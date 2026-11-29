// Builds a whole map: distance fields, terrain, road, water, grass, flowers, trees, rocks,
// themed decorations, sky, clouds, mountains, lights, spawn gates and the Shape Core.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BOUNDS, PATH_HALF, SKIES } from '../data/maps.js';
import { Path } from './path.js';
import { rng, hashStr, vnoise, fbm, GLSL_NOISE, GLSL_GRASS } from './noise.js';
import { toon, glow, patchToon, TIME, RIM } from '../engine/materials.js';
import { Builder, G, D, animate } from '../engine/model.js';
import { themeOf } from '../data/themes.js';
import { themedProps, themedRocks, themedScatter, themedHorizon, themedCrossings, themedFeatures, themedAmbient } from './themed.js';

export const FIELD = { x0: -66, z0: -50, w: 132, h: 100, res: 0.5 };
const FLAT_X = 54, FLAT_Z = 38;

const GRASS_A = new THREE.Color(0x3f8f2a);
const GRASS_B = new THREE.Color(0x79c43c);
const GRASS_C = new THREE.Color(0xc0dc52);

function smooth(e0, e1, x) {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

function segDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1;
  let t = ((px - ax) * dx + (pz - az) * dz) / l2;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const x = ax + dx * t - px, z = az + dz * t - pz;
  return Math.sqrt(x * x + z * z);
}

export class Field {
  constructor(paths, map) {
    const nx = Math.round(FIELD.w / FIELD.res), nz = Math.round(FIELD.h / FIELD.res);
    this.nx = nx;
    this.nz = nz;
    const pf = new Float32Array(nx * nz).fill(40);
    const wf = new Float32Array(nx * nz).fill(40);
    const R = 12;
    const stamp = (arr, pts, offset = 0) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const minx = Math.max(0, Math.floor((Math.min(a.x, b.x) - R - FIELD.x0) / FIELD.res));
        const maxx = Math.min(nx - 1, Math.ceil((Math.max(a.x, b.x) + R - FIELD.x0) / FIELD.res));
        const minz = Math.max(0, Math.floor((Math.min(a.z, b.z) - R - FIELD.z0) / FIELD.res));
        const maxz = Math.min(nz - 1, Math.ceil((Math.max(a.z, b.z) + R - FIELD.z0) / FIELD.res));
        for (let j = minz; j <= maxz; j++) {
          const cz = FIELD.z0 + (j + 0.5) * FIELD.res;
          for (let k = minx; k <= maxx; k++) {
            const cx = FIELD.x0 + (k + 0.5) * FIELD.res;
            const d = segDist(cx, cz, a.x, a.z, b.x, b.z) - offset;
            const idx = j * nx + k;
            if (d < arr[idx]) arr[idx] = d;
          }
        }
      }
    };
    for (const p of paths) stamp(pf, p.pts);
    for (const r of map.rivers || []) {
      const rp = new Path(r.pts, 1);
      stamp(wf, rp.pts, r.w / 2);
    }
    for (const p of map.ponds || []) {
      for (let j = 0; j < nz; j++) {
        const cz = FIELD.z0 + (j + 0.5) * FIELD.res;
        for (let k = 0; k < nx; k++) {
          const cx = FIELD.x0 + (k + 0.5) * FIELD.res;
          const dx = (cx - p.x) / p.rx, dz = (cz - p.z) / p.rz;
          const kk = Math.sqrt(dx * dx + dz * dz);
          if (kk > 3) continue;
          const sd = (kk - 1) * Math.min(p.rx, p.rz) + (vnoise(cx * 0.35, cz * 0.35) - 0.5) * 1.1;
          const idx = j * nx + k;
          if (sd < wf[idx]) wf[idx] = sd;
        }
      }
    }
    // shore noise for rivers too
    for (let j = 0; j < nz; j++) {
      for (let k = 0; k < nx; k++) {
        const idx = j * nx + k;
        if (wf[idx] < 6 && wf[idx] > -6) {
          const cx = FIELD.x0 + (k + 0.5) * FIELD.res, cz = FIELD.z0 + (j + 0.5) * FIELD.res;
          wf[idx] += (vnoise(cx * 0.5 + 9, cz * 0.5) - 0.5) * 0.5;
        }
      }
    }
    if (map.theme && map.theme !== 'grass') {
      for (let i = 0; i < nx * nz; i++) wf[i] = Math.max(wf[i], PATH_HALF + 1.4 - pf[i]);
    }
    this.pf = pf;
    this.wf = wf;
    const data = new Uint16Array(nx * nz * 4);
    for (let i = 0; i < nx * nz; i++) {
      data[i * 4] = THREE.DataUtils.toHalfFloat(Math.min(pf[i], 60));
      data[i * 4 + 1] = THREE.DataUtils.toHalfFloat(Math.max(-30, Math.min(wf[i], 60)));
      data[i * 4 + 2] = 0;
      data[i * 4 + 3] = THREE.DataUtils.toHalfFloat(1);
    }
    const tex = new THREE.DataTexture(data, nx, nz, THREE.RGBAFormat, THREE.HalfFloatType);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    this.texture = tex;
  }

  _sample(arr, x, z) {
    const fx = (x - FIELD.x0) / FIELD.res - 0.5, fz = (z - FIELD.z0) / FIELD.res - 0.5;
    if (fx < 0 || fz < 0 || fx >= this.nx - 1 || fz >= this.nz - 1) return 40;
    const ix = Math.floor(fx), iz = Math.floor(fz);
    const tx = fx - ix, tz = fz - iz;
    const i = iz * this.nx + ix;
    const a = arr[i], b = arr[i + 1], c = arr[i + this.nx], d = arr[i + this.nx + 1];
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  }
  path(x, z) {
    return this._sample(this.pf, x, z);
  }
  water(x, z) {
    return this._sample(this.wf, x, z);
  }
}

export function heightAt(field, x, z) {
  const ex = Math.max(0, Math.abs(x) - FLAT_X), ez = Math.max(0, Math.abs(z) - FLAT_Z);
  const e = Math.hypot(ex, ez);
  let h = (fbm(x * 0.05, z * 0.05) - 0.5) * 0.25;
  if (e > 0) {
    const k = 1 - Math.exp(-e / 16);
    h += k * (5 + fbm(x * 0.022 + 3, z * 0.022) * 22) + e * 0.06;
  }
  if (field) {
    const pd = field.path(x, z);
    if (pd < PATH_HALF + 0.6) h -= 0.08 * (1 - smooth(PATH_HALF - 0.2, PATH_HALF + 0.6, pd));
    const wd = field.water(x, z);
    if (wd < 1.2) h -= Math.min(1.5, (1.2 - wd) * 0.7);
  }
  return h;
}

function gridCoords(min, fineMin, fineMax, max, fine, coarse) {
  const out = [];
  for (let v = min; v < fineMin; v += coarse) out.push(v);
  for (let v = fineMin; v < fineMax; v += fine) out.push(v);
  for (let v = fineMax; v <= max; v += coarse) out.push(v);
  return out;
}

function buildTerrain(field, sky, theme) {
  const T = theme.terrain;
  const xs = gridCoords(-260, FIELD.x0, FIELD.x0 + FIELD.w, 260, 0.5, 4);
  const zs = gridCoords(-220, FIELD.z0, FIELD.z0 + FIELD.h, 220, 0.5, 4);
  const nx = xs.length, nz = zs.length;
  const pos = new Float32Array(nx * nz * 3);
  let p = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = xs[i], z = zs[j];
      pos[p++] = x;
      pos[p++] = heightAt(field, x, z);
      pos[p++] = z;
    }
  }
  const idx = new Uint32Array((nx - 1) * (nz - 1) * 6);
  let q = 0;
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1;
      idx[q++] = a; idx[q++] = c; idx[q++] = b;
      idx[q++] = b; idx[q++] = c; idx[q++] = d;
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.computeVertexNormals();

  const mat = new THREE.MeshToonMaterial({ color: 0xffffff });
  mat.gradientMap = toon(0xffffff).gradientMap;
  const uni = {
    uField: { value: field.texture },
    uFieldRect: { value: new THREE.Vector4(FIELD.x0, FIELD.z0, FIELD.w, FIELD.h) },
    uPathHalf: { value: PATH_HALF },
    uGrassA: { value: new THREE.Color(T.a) },
    uGrassB: { value: new THREE.Color(T.b) },
    uGrassC: { value: new THREE.Color(T.c) },
    uDirt: { value: new THREE.Color(T.dirt) },
    uDirtDark: { value: new THREE.Color(T.dirtDark) },
    uStone: { value: new THREE.Color(T.stone) },
    uSand: { value: new THREE.Color(T.sand) },
    uMode: { value: T.mode },
  };
  patchToon(mat, {
    rim: false,
    extraKey: 'terrain',
    vert: (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nvarying vec3 vWN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed,1.0)).xyz;\nvWN = normalize(mat3(modelMatrix) * objectNormal);');
    },
    frag: (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.fragmentShader = sh.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vWPos; varying vec3 vWN;
uniform sampler2D uField; uniform vec4 uFieldRect; uniform float uPathHalf; uniform float uMode;
uniform vec3 uDirt; uniform vec3 uDirtDark; uniform vec3 uStone; uniform vec3 uSand;
${GLSL_NOISE}
${GLSL_GRASS}`
        )
        .replace(
          'vec4 diffuseColor = vec4( diffuse, opacity );',
          `vec4 diffuseColor = vec4( diffuse, opacity );
vec3 tGlow = vec3(0.0);
{
  vec2 fuv = (vWPos.xz - uFieldRect.xy) / uFieldRect.zw;
  vec4 fld = texture2D(uField, fuv);
  float inside = step(0.0, fuv.x) * step(fuv.x, 1.0) * step(0.0, fuv.y) * step(fuv.y, 1.0);
  float pd = mix(60.0, fld.r, inside);
  float wd = mix(60.0, fld.g, inside);
  vec3 g = grassCol(vWPos.xz);
  float en = vnoise(vWPos.xz * 1.7) * 0.32 + vnoise(vWPos.xz * 0.4) * 0.3 - 0.3;
  float pe = pd + en;
  float pathK = 1.0 - smoothstep(uPathHalf - 0.04, uPathHalf + 0.04, pe);
  vec3 dirt = mix(uDirt, uDirtDark, smoothstep(0.6, 0.85, vnoise(vWPos.xz * 2.9)) * 0.55);
  float pebble = step(0.86, vnoise(vWPos.xz * 6.0));
  dirt = mix(dirt, uStone, pebble * 0.65);
  dirt = mix(dirt, uDirt * 1.07, smoothstep(uPathHalf * 0.8, 0.0, pd) * 0.35);
  float border = smoothstep(uPathHalf - 0.42, uPathHalf - 0.12, pe) * pathK;
  dirt = mix(dirt, uDirtDark * 0.82, border * 0.75);
  float rim = (1.0 - smoothstep(uPathHalf, uPathHalf + 0.5, pe)) * (1.0 - pathK);
  g *= 1.0 - rim * 0.18;
  float slope = 1.0 - clamp(vWN.y, 0.0, 1.0);
  g = mix(g, mix(uStone, g, 0.35), smoothstep(0.28, 0.42, slope));
  vec3 col = mix(g, dirt, pathK);
  float sandK = 1.0 - smoothstep(0.1, 1.2, wd + en * 0.6);
  col = mix(col, uSand, sandK * (1.0 - pathK));
  col = mix(col, uSand * vec3(0.55, 0.62, 0.62), smoothstep(-0.2, -1.4, wd));
  if (uMode > 0.5 && uMode < 1.5) {
    // Magma Wastes: basalt with ash drifts, glowing fissures and an obsidian cobble road
    float n1 = fbm(vWPos.xz * 0.06);
    vec3 rock = mix(uGrassA, uGrassB, smoothstep(0.35, 0.7, n1));
    rock = mix(rock, uGrassC, smoothstep(0.66, 0.86, vnoise(vWPos.xz * 0.21 + 3.1)) * 0.5);
    float cr = abs(vnoise(vWPos.xz * 0.55 + 7.0) - 0.5) + abs(vnoise(vWPos.xz * 1.3) - 0.5) * 0.35;
    float fis = (1.0 - smoothstep(0.006, 0.022, cr)) * smoothstep(0.56, 0.7, fbm(vWPos.xz * 0.03 + 11.0));
    rock = mix(rock, vec3(0.07, 0.04, 0.04), fis * 0.85);
    rock = mix(rock, mix(uStone, rock, 0.3), smoothstep(0.28, 0.42, slope));
    float cob = vnoise(vWPos.xz * 2.2);
    vec3 road = mix(uDirt, uDirtDark, smoothstep(0.45, 0.72, cob));
    float seam = 1.0 - smoothstep(0.03, 0.09, abs(cob - 0.55));
    road = mix(road, uDirtDark * 0.6, seam * 0.6);
    float edgeL = smoothstep(uPathHalf - 0.45, uPathHalf - 0.1, pe) * pathK;
    road = mix(road, vec3(0.1, 0.07, 0.07), edgeL);
    vec3 c2 = mix(rock, road, pathK);
    float nearL = 1.0 - smoothstep(0.0, 1.6, wd + en * 0.5);
    c2 = mix(c2, uSand, nearL * (1.0 - pathK));
    col = c2;
    tGlow = vec3(1.0, 0.3, 0.05) * (fis * 0.9 * (1.0 - pathK) + edgeL * 0.08 + nearL * nearL * 0.6 * (1.0 - pathK));
    tGlow *= 0.8 + 0.2 * sin(uTime * 1.5 + vWPos.x * 0.3 + vWPos.z * 0.2);
  } else if (uMode > 1.5) {
    // Clockwork Works: staggered riveted steel plates, brass panels, tread-plate walkway with hazard edges
    vec2 q = vWPos.xz / 4.0;
    q.x += step(1.0, mod(floor(q.y), 2.0)) * 0.5;
    vec2 cell = floor(q); vec2 fq = fract(q);
    float hs = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    vec3 plate = mix(uGrassA, uGrassB, hs);
    plate = mix(plate, uGrassC, step(0.94, hs));
    float sd2 = min(min(fq.x, 1.0 - fq.x), min(fq.y, 1.0 - fq.y));
    float seam2 = 1.0 - smoothstep(0.0, 0.035, sd2);
    vec2 rc = abs(fq - 0.5);
    float riv = 1.0 - smoothstep(0.028, 0.042, length(rc - vec2(0.43)));
    plate *= 0.88 + vnoise(vWPos.xz * 0.9 + hs * 9.0) * 0.18;
    plate = mix(plate, plate * 0.55, seam2);
    plate = mix(plate, plate * 1.35 + 0.05, riv);
    plate *= 1.0 - smoothstep(0.55, 0.8, fbm(vWPos.xz * 0.05 + 4.0)) * 0.25;
    plate = mix(plate, mix(uStone, plate, 0.25), smoothstep(0.28, 0.42, slope));
    float pathK2 = 1.0 - smoothstep(uPathHalf - 0.03, uPathHalf + 0.03, pd);
    vec2 tq = fract(vWPos.xz * 1.6);
    float tread = step(0.82, 1.0 - abs(tq.x - tq.y));
    vec3 walk = mix(uDirt, uDirt * 1.3, tread * 0.6);
    float edgeB = smoothstep(uPathHalf - 0.55, uPathHalf - 0.38, pd) * pathK2;
    float stripe = step(0.5, fract((vWPos.x + vWPos.z) * 0.7));
    walk = mix(walk, mix(vec3(0.08, 0.08, 0.09), vec3(0.98, 0.74, 0.16), stripe), edgeB);
    vec3 c3 = mix(plate, walk, pathK2);
    float nearC = 1.0 - smoothstep(0.0, 1.0, wd);
    c3 = mix(c3, uSand, nearC * (1.0 - pathK2));
    col = c3;
    tGlow = vec3(1.0, 0.72, 0.18) * edgeB * stripe * 0.1;
  }
  float cs = smoothstep(0.56, 0.63, fbm(vWPos.xz * 0.013 + vec2(uTime * 0.007, uTime * 0.004)));
  col *= 1.0 - cs * 0.15;
  diffuseColor.rgb = col;
}`
        )
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += tGlow;');
    },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  return mesh;
}

function bladeGeometry() {
  const geos = [];
  for (let b = 0; b < 3; b++) {
    const g = new THREE.BufferGeometry();
    const w = 0.07, w2 = 0.045;
    const lean = 0.12;
    const v = [
      -w, 0, 0, w, 0, 0, -w2, 0.5, lean * 0.4,
      w, 0, 0, w2, 0.5, lean * 0.4, -w2, 0.5, lean * 0.4,
      -w2, 0.5, lean * 0.4, w2, 0.5, lean * 0.4, 0, 1, lean,
    ];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const n = [];
    for (let i = 0; i < 9; i++) n.push(0, 1, 0);
    g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    g.rotateY((b / 3) * Math.PI * 2 + (b ? 0.3 : 0));
    g.translate((b - 1) * 0.06, 0, (b % 2) * 0.05);
    geos.push(g);
  }
  return mergeGeometries(geos);
}

function grassMaterial() {
  const mat = new THREE.MeshToonMaterial({ color: 0xffffff });
  mat.gradientMap = toon(0xffffff).gradientMap;
  mat.side = THREE.DoubleSide;
  const uni = { uGrassA: { value: GRASS_A }, uGrassB: { value: GRASS_B }, uGrassC: { value: GRASS_C } };
  patchToon(mat, {
    rim: false,
    noMask: true,
    extraKey: 'grass',
    vert: (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vGP;\nvarying float vGH;')
        .replace(
          '#include <project_vertex>',
          `vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
  vec3 ip = instanceMatrix[3].xyz;
#else
  vec3 ip = vec3(0.0);
#endif
  float hh = position.y;
  float w = sin(uTime * 1.7 + ip.x * 0.31 + ip.z * 0.23) * 0.55 + sin(uTime * 2.9 + ip.x * 0.83 - ip.z * 0.4) * 0.22;
  float gust = smoothstep(0.4, 1.0, sin(uTime * 0.45 + ip.x * 0.05)) * 0.6;
  mvPosition.x += (w + gust) * hh * hh * 0.2;
  mvPosition.z += (w * 0.6 + gust * 0.4) * hh * hh * 0.12;
  vGP = ip; vGH = hh;
  mvPosition = modelViewMatrix * mvPosition;
  gl_Position = projectionMatrix * mvPosition;`
        );
    },
    frag: (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vGP;\nvarying float vGH;\n${GLSL_NOISE}\n${GLSL_GRASS}`)
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal = normalize(vNormal);')
        .replace(
          'vec4 diffuseColor = vec4( diffuse, opacity );',
          `vec3 gc = grassCol(vGP.xz);
  vec3 tip = mix(gc * 1.25 + vec3(0.03, 0.05, 0.0), uGrassC * 1.1, 0.25);
  vec3 col = mix(gc * 0.78, tip, smoothstep(0.0, 1.0, vGH));
  vec4 diffuseColor = vec4(col, opacity);`
        );
    },
  });
  return mat;
}

// ---------------------------------------------------------------- decor geometry helpers
function colored(geo, color) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  const c = new THREE.Color(color);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  if (g.attributes.uv) g.deleteAttribute('uv');
  return g;
}
function xf(geo, { p = [0, 0, 0], s = [1, 1, 1], r = [0, 0, 0] }) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...p),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(r[0] * D, r[1] * D, r[2] * D)),
    new THREE.Vector3(...(typeof s === 'number' ? [s, s, s] : s))
  );
  geo.applyMatrix4(m);
  return geo;
}
function part(geoName, color, t) {
  return xf(colored(G[geoName], color), t);
}

function treeVariants() {
  const ico1 = new THREE.IcosahedronGeometry(0.5, 1);
  const round = mergeGeometries([
    part('cyl8', 0x8a5a36, { p: [0, 1.1, 0], s: [0.45, 2.2, 0.45] }),
    xf(colored(ico1, 0x4f9e35), { p: [0, 3.0, 0], s: [3.0, 2.6, 3.0] }),
    xf(colored(ico1, 0x62b83f), { p: [0.9, 3.8, 0.3], s: [2.0, 1.8, 2.0] }),
    xf(colored(ico1, 0x3f8a2e), { p: [-0.8, 3.5, -0.4], s: [1.9, 1.7, 1.9] }),
  ]);
  const pine = mergeGeometries([
    part('cyl8', 0x7a4e2e, { p: [0, 0.9, 0], s: [0.4, 1.8, 0.4] }),
    part('cone6', 0x2f7d3c, { p: [0, 2.4, 0], s: [2.8, 2.4, 2.8] }),
    part('cone6', 0x3a8f45, { p: [0, 3.6, 0], s: [2.2, 2.0, 2.2] }),
    part('cone6', 0x46a250, { p: [0, 4.6, 0], s: [1.5, 1.6, 1.5] }),
  ]);
  const birch = mergeGeometries([
    part('cyl8', 0xe9e4d6, { p: [0, 1.5, 0], s: [0.3, 3.0, 0.3] }),
    part('box', 0x3b3a36, { p: [0, 1.2, 0.15], s: [0.32, 0.08, 0.05] }),
    part('box', 0x3b3a36, { p: [0, 2.1, -0.15], s: [0.32, 0.08, 0.05] }),
    part('oct', 0x8fd14f, { p: [0, 3.6, 0], s: [2.4, 2.8, 2.4] }),
    part('oct', 0x7cc244, { p: [0.4, 4.4, 0.2], s: [1.4, 1.6, 1.4] }),
  ]);
  const bush = mergeGeometries([
    xf(colored(ico1, 0x4c9a33), { p: [0, 0.5, 0], s: [1.6, 1.2, 1.6] }),
    xf(colored(ico1, 0x5db23c), { p: [0.7, 0.45, 0.2], s: [1.1, 0.9, 1.1] }),
    xf(colored(ico1, 0x438b2e), { p: [-0.6, 0.4, -0.3], s: [1.0, 0.8, 1.0] }),
  ]);
  const blossom = mergeGeometries([
    part('cyl8', 0x7d5034, { p: [0, 1.0, 0], s: [0.38, 2.0, 0.38] }),
    xf(colored(ico1, 0xf4a7c8), { p: [0, 2.8, 0], s: [2.6, 2.0, 2.6] }),
    xf(colored(ico1, 0xf9c4dc), { p: [0.7, 3.4, 0.2], s: [1.6, 1.3, 1.6] }),
  ]);
  return { round, pine, birch, bush, blossom };
}

function swayMaterial(key) {
  const m = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true });
  m.gradientMap = toon(0xffffff).gradientMap;
  patchToon(m, {
    rim: true,
    extraKey: 'sway' + key,
    vert: (sh) => {
      sh.vertexShader = sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
#ifdef USE_INSTANCING
  vec3 ipp = instanceMatrix[3].xyz;
#else
  vec3 ipp = vec3(0.0);
#endif
  float sw = max(0.0, position.y - 1.6);
  transformed.x += sin(uTime * 1.3 + ipp.x * 0.2 + ipp.z * 0.13) * sw * 0.05;
  transformed.z += cos(uTime * 1.1 + ipp.z * 0.2) * sw * 0.035;`
      );
    },
  });
  return m;
}

const SKY_VERT = `varying vec3 vDir; void main(){ vDir = position; vec4 p = modelViewMatrix * vec4(position,1.0); gl_Position = projectionMatrix * p; }`;
const SKY_FRAG = `
uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uSun; uniform vec3 uSunDir; varying vec3 vDir;
void main(){
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 c = mix(uHorizon, uZenith, pow(smoothstep(-0.02, 0.65, h), 0.65));
  c = mix(c, uHorizon * 0.92, smoothstep(0.02, -0.2, h));
  float s = max(dot(d, normalize(uSunDir)), 0.0);
  c += uSun * (smoothstep(0.9993, 0.9996, s) * 4.0 + pow(s, 14.0) * 0.28 + pow(s, 3.0) * 0.06);
  gl_FragColor = vec4(c, 1.0);
}`;

const WATER_VERT = `
varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const WATER_FRAG = `
uniform sampler2D uField; uniform vec4 uFieldRect; uniform float uTime; uniform vec3 uDeep; uniform vec3 uShallow; uniform vec3 uFoam; uniform float uKind; uniform float uGlow;
uniform vec3 fogColor; uniform float fogNear; uniform float fogFar;
varying vec3 vW;
${GLSL_NOISE}
void main(){
  vec2 fuv = (vW.xz - uFieldRect.xy) / uFieldRect.zw;
  float wd = texture2D(uField, fuv).g;
  if (wd > 0.05 || fuv.x < 0.0 || fuv.y < 0.0 || fuv.x > 1.0 || fuv.y > 1.0) discard;
  float depth = clamp(-wd / 3.0, 0.0, 1.0);
  vec3 c = mix(uShallow, uDeep, smoothstep(0.0, 1.0, depth));
  if (uKind > 0.5 && uKind < 1.5) {
    // molten lava: dark crust plates drifting over glowing magma
    vec2 fl = vW.xz * 0.35 + vec2(uTime * 0.05, uTime * 0.03);
    float crust = smoothstep(0.5, 0.62, vnoise(fl) * 0.6 + vnoise(fl * 2.3 - uTime * 0.04) * 0.4);
    vec3 hot = mix(uShallow, uFoam, smoothstep(0.6, 0.9, vnoise(vW.xz * 0.8 + uTime * 0.2)));
    c = mix(hot * uGlow, uDeep * 0.3, crust);
    c = mix(c, uFoam * uGlow, smoothstep(-0.6, -0.05, wd) * 0.7);
    c *= 0.85 + 0.15 * sin(uTime * 2.0 + vW.x * 0.4);
  } else if (uKind > 1.5) {
    // coolant: glowing teal with slow ripples and bright edges
    float rp = vnoise(vW.xz * 0.6 + vec2(uTime * 0.2, -uTime * 0.15));
    c = mix(uDeep, uShallow, smoothstep(0.3, 0.8, rp) * (1.0 - depth * 0.6)) * uGlow;
    c += step(0.5, smoothstep(-0.45, -0.05, wd)) * uFoam * 0.6;
  } else {
    float r = vnoise(vW.xz * 0.9 + vec2(uTime * 0.35, uTime * 0.2)) + vnoise(vW.xz * 1.7 - vec2(uTime * 0.25, -uTime * 0.3));
    c += step(1.38, r) * 0.22 * vec3(0.8, 0.95, 1.0);
    float foam = smoothstep(-0.55, -0.05, wd + sin(uTime * 1.6 + vW.x * 0.8 + vW.z * 0.6) * 0.12);
    c = mix(c, uFoam, step(0.5, foam) * 0.9);
    float sp = step(0.985, vnoise(vW.xz * 4.0 + uTime * 0.6));
    c += sp * 1.6;
  }
  float fd = length(cameraPosition - vW);
  c = mix(c, fogColor, smoothstep(fogNear, fogFar, fd));
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`;

// ---------------------------------------------------------------- World
export class World {
  constructor(scene, map, opts = {}) {
    this.scene = scene;
    this.map = map;
    this.group = new THREE.Group();
    this.group.name = 'world';
    scene.add(this.group);
    this.paths = map.paths.map((c) => new Path(c, 0.5));
    this.field = new Field(this.paths, map);
    this.obstacles = [];
    this.animated = [];
    this.r = rng(hashStr(map.id));
    this.opts = opts;
    this.sky = SKIES[map.sky] || SKIES.day;
    this.theme = themeOf(map);
    this.headless = !!opts.headless;
    if (this.headless) return;
    const grassy = this.theme.id === 'grass';
    this._lights();
    this._sky();
    this.terrain = buildTerrain(this.field, this.sky, this.theme);
    this.group.add(this.terrain);
    this._water();
    if (grassy) {
      this._trees();
      this._rocks();
    } else {
      themedProps(this);
      themedRocks(this);
    }
    this._features();
    if (grassy) {
      this._grass(opts.grass ?? 1);
      this._flowers();
    } else {
      themedScatter(this);
      themedAmbient(this);
    }
    this._structures();
  }

  height(x, z) {
    return heightAt(this.field, x, z);
  }

  // ---- lights
  _lights() {
    const s = this.sky;
    const sun = new THREE.DirectionalLight(s.sun, s.sunI);
    const dir = new THREE.Vector3(...s.sunDir).normalize();
    sun.position.copy(dir).multiplyScalar(120);
    sun.target.position.set(0, 0, 0);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -70; sc.right = 70; sc.top = 56; sc.bottom = -56;
    sc.near = 10; sc.far = 300;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.04;
    this.group.add(sun, sun.target);
    this.sun = sun;
    const hemi = new THREE.HemisphereLight(s.hemiSky, s.hemiGround, s.hemiI);
    this.group.add(hemi);
    this.hemi = hemi;
    this.scene.fog = new THREE.Fog(s.fog, 170, 820);
    this.scene.background = new THREE.Color(s.horizon);
  }

  _sky() {
    const s = this.sky;
    const mat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      uniforms: {
        uZenith: { value: new THREE.Color(s.zenith) },
        uHorizon: { value: new THREE.Color(s.horizon) },
        uSun: { value: new THREE.Color(s.sun) },
        uSunDir: { value: new THREE.Vector3(...s.sunDir) },
      },
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 32, 16), mat);
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    this.group.add(sky);
    this.skyMesh = sky;

    const r = this.r;
    if (this.theme.id !== 'grass') themedHorizon(this);
    // mountains far away
    const mg = [];
    for (let i = 0; i < (this.theme.id === 'grass' ? 26 : 0); i++) {
      const a = (i / 26) * Math.PI * 2 + r() * 0.2;
      const dist = 520 + r() * 260;
      const hgt = 90 + r() * 150;
      const rad = 90 + r() * 90;
      const x = Math.cos(a) * dist, z = Math.sin(a) * dist;
      mg.push(xf(colored(G.cone6, i % 3 === 0 ? 0x6f9a7a : 0x7fa889), { p: [x, hgt / 2 - 10, z], s: [rad, hgt, rad], r: [0, r() * 60, 0] }));
      mg.push(xf(colored(G.cone6, 0xf4f8ff), { p: [x, hgt - 10 - hgt * 0.14, z], s: [rad * 0.3, hgt * 0.29, rad * 0.3], r: [0, 0, 0] }));
    }
    if (mg.length) this.group.add(new THREE.Mesh(mergeGeometries(mg), toon(0xffffff, { vc: true, flat: true, rim: false })));

    // stylised cumulus clouds
    this.clouds = [];
    const cm = toon(this.theme.cloud, { soft: true });
    for (let i = 0; i < 26; i++) {
      const c = new THREE.Group();
      const n = 4 + Math.floor(r() * 5);
      for (let k = 0; k < n; k++) {
        const m = new THREE.Mesh(G.ico1, cm);
        const sz = 14 + r() * 22;
        m.scale.set(sz * 1.3, sz * 0.75, sz);
        m.position.set((k - n / 2) * 13 + r() * 6, r() * 7, r() * 12 - 6);
        c.add(m);
      }
      const a = r() * Math.PI * 2;
      const d = 260 + r() * 420;
      c.position.set(Math.cos(a) * d, 90 + r() * 90, Math.sin(a) * d);
      c.userData.speed = 2 + r() * 3;
      this.group.add(c);
      this.clouds.push(c);
    }
  }

  _water() {
    const m = this.map;
    if (!(m.ponds && m.ponds.length) && !(m.rivers && m.rivers.length)) return;
    const mat = new THREE.ShaderMaterial({
      vertexShader: WATER_VERT,
      fragmentShader: WATER_FRAG,
      uniforms: {
        uField: { value: this.field.texture },
        uFieldRect: { value: new THREE.Vector4(FIELD.x0, FIELD.z0, FIELD.w, FIELD.h) },
        uTime: TIME,
        uDeep: { value: new THREE.Color(this.theme.liquid.deep) },
        uShallow: { value: new THREE.Color(this.theme.liquid.shallow) },
        uFoam: { value: new THREE.Color(this.theme.liquid.foam) },
        uKind: { value: { water: 0, lava: 1, coolant: 2 }[this.theme.liquid.kind] || 0 },
        uGlow: { value: this.theme.liquid.glow || 1 },
        fogColor: { value: new THREE.Color(this.sky.fog) },
        fogNear: { value: 170 },
        fogFar: { value: 820 },
      },
    });
    const geo = new THREE.PlaneGeometry(FIELD.w, FIELD.h, 1, 1);
    geo.rotateX(-Math.PI / 2);
    const water = new THREE.Mesh(geo, mat);
    water.position.set(FIELD.x0 + FIELD.w / 2, -0.32, FIELD.z0 + FIELD.h / 2);
    this.group.add(water);
  }

  // Place helper: random point satisfying constraints
  _spot(test, tries = 40) {
    const r = this.r;
    for (let i = 0; i < tries; i++) {
      const x = r(), z = r();
      const res = test(x, z);
      if (res) return res;
    }
    return null;
  }

  _clear(x, z, pathGap, waterGap = 1) {
    return this.field.path(x, z) > pathGap && this.field.water(x, z) > waterGap && !this._nearSpecial(x, z, 7);
  }

  _nearSpecial(x, z, r) {
    for (const p of this.paths) {
      const a = p.pts[0], b = p.pts[p.pts.length - 1];
      if (Math.hypot(a.x - x, a.z - z) < r || Math.hypot(b.x - x, b.z - z) < r + 2) return true;
    }
    return false;
  }

  _trees() {
    const r = this.r;
    const variants = treeVariants();
    const names = Object.keys(variants);
    const lists = Object.fromEntries(names.map((n) => [n, []]));
    const dens = this.map.treeDensity ?? 1;
    const pick = () => {
      const v = r();
      if (this.map.features.includes('petal') || this.map.id === 'petal') return v < 0.4 ? 'blossom' : v < 0.7 ? 'round' : 'bush';
      return v < 0.36 ? 'round' : v < 0.6 ? 'pine' : v < 0.78 ? 'birch' : v < 0.9 ? 'bush' : 'blossom';
    };
    // ring of trees around the play field + scattered on hills
    const count = Math.floor(260 * dens);
    for (let i = 0; i < count; i++) {
      const s = this._spot((u, v) => {
        const x = -120 + u * 240, z = -95 + v * 170;
        const inPlay = Math.abs(x) < BOUNDS.maxX - 1 && Math.abs(z) < BOUNDS.maxZ - 1;
        if (inPlay && r() > 0.06) return null;
        if (!this._clear(x, z, inPlay ? 6 : 4.5, 2)) return null;
        // keep the camera-facing foreground (near edge) sparse
        if (z > 36 && r() > 0.25) return null;
        return [x, z, inPlay];
      });
      if (!s) continue;
      const [x, z, inPlay] = s;
      const kind = pick();
      const sc = (inPlay ? 0.85 : 1) * (0.8 + r() * 0.7) * (kind === 'bush' ? 0.9 : 1.15);
      lists[kind].push({ x, z, sc, rot: r() * 6.28 });
      if (inPlay) this.obstacles.push({ x, z, r: kind === 'bush' ? 1.2 * sc : 1.5 * sc });
    }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3();
    const col = new THREE.Color();
    for (const n of names) {
      const L = lists[n];
      if (!L.length) continue;
      const im = new THREE.InstancedMesh(variants[n], swayMaterial(n), L.length);
      L.forEach((t, i) => {
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.rot);
        v.set(t.x, this.height(t.x, t.z) - 0.1, t.z);
        sc.setScalar(t.sc);
        m4.compose(v, q, sc);
        im.setMatrixAt(i, m4);
        col.setHSL(0, 0, 0.88 + r() * 0.2);
        im.setColorAt(i, col);
      });
      im.castShadow = true;
      im.receiveShadow = false;
      this.group.add(im);
    }
  }

  _rocks() {
    const r = this.r;
    const L = [];
    for (let i = 0; i < 90; i++) {
      const s = this._spot((u, v) => {
        const x = -100 + u * 200, z = -80 + v * 140;
        if (!this._clear(x, z, 3.2, 1.2)) return null;
        const inPlay = Math.abs(x) < BOUNDS.maxX && Math.abs(z) < BOUNDS.maxZ;
        if (inPlay && r() > 0.35) return null;
        return [x, z, inPlay];
      });
      if (!s) continue;
      const [x, z, inPlay] = s;
      const size = inPlay ? 0.4 + r() * 0.8 : 0.6 + r() * 2.2;
      L.push({ x, z, size });
      if (inPlay && size > 0.9) this.obstacles.push({ x, z, r: size * 0.8 });
    }
    const geo = mergeGeometries([part('dod', 0x9ea7b3, { p: [0, 0.25, 0], s: [1.2, 0.8, 1] }), part('dod', 0xb3bac4, { p: [0.45, 0.12, 0.3], s: [0.55, 0.4, 0.5] })]);
    const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vc: true, flat: true }), L.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    const col = new THREE.Color();
    L.forEach((t, i) => {
      e.set(r() * 0.3, r() * 6.28, r() * 0.3);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(t.x, this.height(t.x, t.z) - 0.05, t.z), q, new THREE.Vector3(t.size, t.size * (0.7 + r() * 0.5), t.size));
      im.setMatrixAt(i, m4);
      col.setHSL(0.58, 0.08, 0.65 + r() * 0.15);
      im.setColorAt(i, col);
    });
    im.castShadow = true;
    this.group.add(im);
  }

  _grass(density) {
    if (density <= 0) return;
    const r = rng(hashStr(this.map.id + 'grass'));
    const target = Math.floor(70000 * density);
    const list = [];
    let guard = 0;
    while (list.length < target && guard++ < target * 3) {
      const x = FIELD.x0 + 2 + r() * (FIELD.w - 4);
      const z = FIELD.z0 + 2 + r() * (FIELD.h - 4);
      const pd = this.field.path(x, z);
      if (pd < PATH_HALF + 0.05 + r() * 0.35) continue;
      if (this.field.water(x, z) < 0.35) continue;
      const n = fbm(x * 0.08, z * 0.08);
      if (r() > 0.25 + n * 0.95) continue;
      list.push(x, z, n);
    }
    const n = list.length / 3;
    const im = new THREE.InstancedMesh(bladeGeometry(), grassMaterial(), n);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), s = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < n; i++) {
      const x = list[i * 3], z = list[i * 3 + 1], nn = list[i * 3 + 2];
      const pd = this.field.path(x, z);
      const edge = smooth(PATH_HALF, PATH_HALF + 2.5, pd);
      const hgt = (0.35 + r() * 0.45 + nn * 0.55) * (0.55 + edge * 0.45);
      q.setFromAxisAngle(up, r() * 6.28);
      v.set(x, this.height(x, z) - 0.02, z);
      s.set(1.0 + r() * 0.5, hgt, 1.0 + r() * 0.5);
      m4.compose(v, q, s);
      im.setMatrixAt(i, m4);
    }
    im.frustumCulled = false;
    im.receiveShadow = true;
    im.castShadow = false;
    this.group.add(im);
    this.grass = im;
  }

  _flowers() {
    const r = rng(hashStr(this.map.id + 'flowers'));
    const f = this.map.features;
    let count = 2600;
    if (f.includes('flowerfields')) count = 7000;
    const palette = f.includes('clovers')
      ? [0xffffff, 0xf7e6ff, 0xffd6ea]
      : [0xffffff, 0xffe066, 0xff8fb8, 0xb58cff, 0xff6b6b, 0x8fd3ff, 0xffb347];
    const L = [];
    let guard = 0;
    while (L.length < count && guard++ < count * 4) {
      // clusters
      const cx = FIELD.x0 + 3 + r() * (FIELD.w - 6), cz = FIELD.z0 + 3 + r() * (FIELD.h - 6);
      const color = palette[Math.floor(r() * palette.length)];
      const k = 3 + Math.floor(r() * 10);
      for (let i = 0; i < k; i++) {
        const x = cx + (r() - 0.5) * 3, z = cz + (r() - 0.5) * 3;
        if (this.field.path(x, z) < PATH_HALF + 0.4 || this.field.water(x, z) < 0.6) continue;
        L.push({ x, z, color });
      }
    }
    const geo = mergeGeometries([part('oct', 0xffffff, { p: [0, 0.32, 0], s: [0.26, 0.2, 0.26] }), part('box', 0xffee88, { p: [0, 0.4, 0], s: [0.08, 0.06, 0.08] })]);
    const mat = toon(0xffffff, { vc: true, noMask: true, rim: false });
    const im = new THREE.InstancedMesh(geo, mat, L.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
    L.forEach((t, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28);
      const s = 0.8 + r() * 0.6;
      m4.compose(new THREE.Vector3(t.x, this.height(t.x, t.z), t.z), q, new THREE.Vector3(s, s, s));
      im.setMatrixAt(i, m4);
      im.setColorAt(i, col.set(t.color));
    });
    this.group.add(im);
  }

  // ---- themed decorations
  _features() {
    const f = this.map.features;
    const r = this.r;
    const decor = new THREE.Group();
    this.group.add(decor);
    const b = new Builder(decor);
    const place = (x, z, rad) => this.obstacles.push({ x, z, r: rad });
    const ground = (x, z) => this.height(x, z);

    if (this.theme.id !== 'grass') {
      themedFeatures(this, b);
      themedCrossings(this, b);
    }
    if (f.includes('fences')) {
      for (let k = 0; k < 6; k++) {
        const s = this._spot((u, v) => {
          const x = -50 + u * 100, z = -36 + v * 72;
          return this._clear(x, z, 5) && Math.abs(z) > 10 ? [x, z] : null;
        });
        if (!s) continue;
        const [x0, z0] = s;
        const ang = r() * Math.PI;
        const n = 4 + Math.floor(r() * 4);
        for (let i = 0; i < n; i++) {
          const x = x0 + Math.cos(ang) * i * 1.6, z = z0 + Math.sin(ang) * i * 1.6;
          if (!this._clear(x, z, 3)) break;
          b.p('box', 0x9b6a3f, [x, ground(x, z) + 0.5, z], [0.22, 1.0, 0.22]);
          if (i > 0) {
            const mx = x - Math.cos(ang) * 0.8, mz = z - Math.sin(ang) * 0.8;
            b.p('box', 0xb98552, [mx, ground(mx, mz) + 0.7, mz], [1.6, 0.14, 0.1], [0, -ang / D, 0]);
            b.p('box', 0xb98552, [mx, ground(mx, mz) + 0.4, mz], [1.6, 0.14, 0.1], [0, -ang / D, 0]);
          }
        }
      }
    }
    if (f.includes('hay')) {
      for (let k = 0; k < 10; k++) {
        const s = this._spot((u, v) => {
          const x = -52 + u * 104, z = -36 + v * 72;
          return this._clear(x, z, 4.5) ? [x, z] : null;
        });
        if (!s) continue;
        const [x, z] = s;
        b.p('cyl', 0xe8c35a, [x, ground(x, z) + 0.6, z], [1.3, 1.2, 1.3], [90, r() * 180, 0]);
        b.p('torusThin', 0xb8913a, [x, ground(x, z) + 0.6, z], [1.3, 1.3, 1.3], [0, r() * 180, 0]);
        place(x, z, 1.0);
      }
    }
    if (f.includes('windmill')) {
      const x = 42, z = -25;
      const y = ground(x, z);
      b.p('frustum4', 0xf1e6cf, [x, y + 4, z], [5, 8, 5]);
      b.p('pyr', 0xc24a3a, [x, y + 9.2, z], [5.4, 3, 5.4]);
      b.p('box', 0x7a5030, [x, y + 1.3, z + 2.2], [1.4, 2.4, 0.4]);
      const hub = b.g([x, y + 7, z + 2.6]);
      for (let i = 0; i < 4; i++) {
        const arm = b.g([0, 0, 0], [0, 0, i * 90], hub);
        b.p('box', 0x8a5a34, [0, 3, 0], [0.3, 6, 0.2], null, { parent: arm });
        b.p('box', 0xf7f2e6, [0.8, 3.6, 0], [1.3, 4.2, 0.08], null, { parent: arm });
      }
      b.p('cyl', 0x5a3a22, [0, 0, 0], [0.9, 0.6, 0.9], [90, 0, 0], { parent: hub });
      b.a(hub, 'spin', { ax: 'z', sp: 0.5 });
      place(x, z, 4);
    }
    if (f.includes('reeds')) {
      const geo = mergeGeometries([part('cyl8', 0x5d9b3c, { p: [0, 0.7, 0], s: [0.06, 1.4, 0.06] }), part('capsule', 0x7a4f2e, { p: [0, 1.35, 0], s: [0.1, 0.18, 0.1] })]);
      const L = [];
      for (let i = 0; i < 3000 && L.length < 260; i++) {
        const x = FIELD.x0 + r() * FIELD.w, z = FIELD.z0 + r() * FIELD.h;
        const wd = this.field.water(x, z);
        if (wd > -0.2 && wd < 0.9 && this.field.path(x, z) > 3) L.push([x, z]);
      }
      const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vc: true, noMask: true }), L.length);
      const m4 = new THREE.Matrix4();
      L.forEach(([x, z], i) => {
        m4.makeRotationY(r() * 6);
        m4.setPosition(x, ground(x, z) - 0.1, z);
        const s = 0.7 + r() * 0.6;
        m4.scale(new THREE.Vector3(s, s, s));
        im.setMatrixAt(i, m4);
      });
      decor.add(im);
    }
    if (f.includes('dock')) {
      const x = 12, z = -5;
      for (let i = 0; i < 6; i++) b.p('box', i % 2 ? 0xa8763f : 0xb98552, [x - i * 1.0, -0.05, z], [0.95, 0.18, 2.6]);
      for (let i = 0; i < 4; i++) b.p('cyl8', 0x7a5030, [x - (i % 2) * 5, -0.5, z + (i < 2 ? 1.2 : -1.2)], [0.25, 1.4, 0.25]);
      const boat = b.g([x - 8, -0.25, z + 3], [0, 30, 0]);
      b.p('box', 0xc96b3a, [0, 0.1, 0], [1.4, 0.5, 3.2], null, { parent: boat });
      b.p('box', 0x8a4d2a, [0, 0.38, 0], [1.2, 0.08, 2.9], null, { parent: boat });
      b.a(boat, 'bob', { amp: 0.06, sp: 1.3 });
      b.a(boat, 'swing', { ax: 'z', amp: 0.05, sp: 1.1 });
    }
    if (f.includes('stones') || f.includes('bigtree')) {
      for (let k = 0; k < (f.includes('stones') ? 3 : 1); k++) {
        const s = this._spot((u, v) => {
          const x = -46 + u * 92, z = -30 + v * 60;
          return this._clear(x, z, 9) ? [x, z] : null;
        }, 80);
        if (!s) continue;
        const [cx, cz] = s;
        const n = 6;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          const x = cx + Math.cos(a) * 4, z = cz + Math.sin(a) * 4;
          const h = 2 + r() * 1.8;
          b.p('box', 0xa7a9a2, [x, ground(x, z) + h / 2, z], [1.1, h, 0.8], [r() * 8, -a / D, r() * 8], { flat: true });
          if (i % 2 === 0) b.p('box', 0x6aa548, [x, ground(x, z) + h + 0.08, z], [1.15, 0.2, 0.85], [0, -a / D, 0]);
          place(x, z, 1);
        }
        const rune = b.p('oct', 0x6ff0d0, [cx, ground(cx, cz) + 1.6, cz], [0.8, 1.3, 0.8], null, { glow: 1.6 });
        b.a(rune, 'spin', { sp: 0.8 });
        b.a(rune, 'bob', { amp: 0.25, sp: 1.2 });
      }
    }
    if (f.includes('bigtree')) {
      const x = 0, z = 33;
      const y = ground(x, z);
      b.p('cyl8', 0x7a4a2a, [x, y + 5, z], [2.6, 10, 2.6]);
      for (let i = 0; i < 4; i++) b.p('box', 0x6a3f22, [x + Math.cos(i * 1.6) * 1.8, y + 0.6, z + Math.sin(i * 1.6) * 1.8], [1.2, 1.2, 3], [0, i * 92, 30]);
      const cols = [0x3f8f30, 0x4fa83a, 0x60b844, 0x3a7f2a];
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const m = b.p('ico1', cols[i % 4], [x + Math.cos(a) * 5.5, y + 11 + r() * 3, z + Math.sin(a) * 4.5], [7 + r() * 3, 5 + r() * 2, 7 + r() * 3]);
        b.a(m, 'swing', { ax: 'z', amp: 0.02, sp: 0.8 });
      }
      b.p('ico1', 0x55a33c, [x, y + 15, z], [9, 6, 9]);
      place(x, z, 4);
    }
    if (f.includes('sunflowers') || f.includes('foxgloves') || f.includes('clovers')) {
      const kind = f.includes('sunflowers') ? 'sun' : f.includes('foxgloves') ? 'fox' : 'clover';
      let geo;
      if (kind === 'sun')
        geo = mergeGeometries([
          part('cyl8', 0x5c9a34, { p: [0, 0.9, 0], s: [0.1, 1.8, 0.1] }),
          part('cyl', 0xffcf2e, { p: [0, 1.9, 0.08], s: [0.8, 0.08, 0.8], r: [75, 0, 0] }),
          part('cyl', 0x6b3e1e, { p: [0, 1.92, 0.13], s: [0.38, 0.1, 0.38], r: [75, 0, 0] }),
          part('box', 0x5c9a34, { p: [0.18, 0.9, 0], s: [0.35, 0.06, 0.18], r: [0, 0, 20] }),
        ]);
      else if (kind === 'fox')
        geo = mergeGeometries([
          part('cyl8', 0x4f8f34, { p: [0, 0.7, 0], s: [0.08, 1.4, 0.08] }),
          part('cone6', 0xc86bd8, { p: [0, 1.25, 0], s: [0.4, 0.5, 0.4] }),
          part('cone6', 0xd98ae6, { p: [0, 1.6, 0], s: [0.32, 0.4, 0.32] }),
          part('cone6', 0xe8a8f2, { p: [0, 1.9, 0], s: [0.22, 0.32, 0.22] }),
        ]);
      else
        geo = mergeGeometries([
          part('sphere', 0x3f9a3a, { p: [0.14, 0.18, 0], s: [0.3, 0.08, 0.3] }),
          part('sphere', 0x46a842, { p: [-0.14, 0.18, 0], s: [0.3, 0.08, 0.3] }),
          part('sphere', 0x3a8f36, { p: [0, 0.18, 0.14], s: [0.3, 0.08, 0.3] }),
        ]);
      const L = [];
      const want = kind === 'clover' ? 2400 : 520;
      for (let i = 0; i < want * 6 && L.length < want; i++) {
        const x = FIELD.x0 + 2 + r() * (FIELD.w - 4), z = FIELD.z0 + 2 + r() * (FIELD.h - 4);
        if (fbm(x * 0.06 + 5, z * 0.06) < 0.5) continue;
        if (this.field.path(x, z) < PATH_HALF + (kind === 'clover' ? 0.5 : 2.2) || this.field.water(x, z) < 1) continue;
        if (kind !== 'clover' && Math.abs(x) < BOUNDS.maxX - 6 && Math.abs(z) < BOUNDS.maxZ - 4 && r() < 0.75) continue;
        L.push([x, z]);
      }
      const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vc: true, noMask: kind === 'clover' }), L.length);
      const m4 = new THREE.Matrix4();
      L.forEach(([x, z], i) => {
        m4.makeRotationY(kind === 'sun' ? -0.4 + r() * 0.8 : r() * 6.28);
        const s = kind === 'clover' ? 0.8 + r() * 0.8 : 0.85 + r() * 0.5;
        m4.scale(new THREE.Vector3(s, s, s));
        m4.setPosition(x, ground(x, z), z);
        im.setMatrixAt(i, m4);
      });
      im.castShadow = kind !== 'clover';
      decor.add(im);
    }
    this.decor = decor;
  }

  // ---- spawn gates + Shape Core
  _structures() {
    this.gates = [];
    const seen = new Set();
    for (const p of this.paths) {
      const a = p.pts[0];
      const key = `${Math.round(a.x)}|${Math.round(a.z)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const n = p.pts[Math.min(8, p.pts.length - 1)];
      const ang = Math.atan2(n.x - a.x, n.z - a.z);
      const gate = new THREE.Group();
      gate.position.set(a.x + Math.sin(ang) * 2, this.height(a.x, a.z), a.z + Math.cos(ang) * 2);
      gate.rotation.y = ang;
      const b = new Builder(gate);
      const GT = this.theme.gate;
      const stone = GT.stone, dark = GT.dark;
      for (let i = 0; i < 9; i++) {
        const t = (i / 8) * Math.PI;
        const x = Math.cos(t) * 3.4, y = Math.sin(t) * 3.6 + 0.6;
        const m = b.p('box', i % 2 ? stone : dark, [x, y, 0], [1.1, 1.0, 1.2], [0, 0, t / D], { flat: true });
        b.a(m, 'float', { amp: 0.12, sp: 1.2, ph: i });
      }
      b.p('hex', GT.base, [0, 0.12, 0], [8, 0.3, 3.2]);
      const ring = b.p('torus', GT.ring, [0, 2.6, 0], [5.6, 5.6, 2], null, { glow: 2.4 });
      b.a(ring, 'spin', { ax: 'z', sp: 0.7 });
      const disc = new THREE.Mesh(
        new THREE.CircleGeometry(2.7, 40),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(GT.disc).multiplyScalar(1.2), transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide })
      );
      disc.position.set(0, 2.6, 0);
      gate.add(disc);
      const inner = b.p('torusThin', GT.inner, [0, 2.6, 0], [3.6, 3.6, 3], null, { glow: 3 });
      b.a(inner, 'spin', { ax: 'z', sp: -1.4 });
      b.a(inner, 'pulse', { amp: 0.08, sp: 3 });
      this.group.add(gate);
      this.gates.push(gate);
      this.animated.push(gate);
    }
    // a Shape Core at every distinct road end (1.5 maps can have up to three exits)
    this.cores = [];
    this.coreCrystals = [];
    this.coreOfPath = [];
    for (const p of this.paths) {
      const end = p.pts[p.pts.length - 1];
      let k = this.cores.findIndex((c) => Math.hypot(c.position.x - end.x, c.position.z - end.z) < 3);
      if (k < 0) {
        k = this.cores.length;
        this._buildCore(end);
      }
      this.coreOfPath.push(k);
    }
    this.core = this.cores[0];
    this.coreCrystal = this.coreCrystals[0];
    for (const p of this.paths) {
      const a = p.pts[0];
      this.obstacles.push({ x: a.x, z: a.z, r: 4.5 });
    }
  }

  _buildCore(end) {
    const core = new THREE.Group();
    core.position.set(end.x, this.height(end.x, end.z), end.z);
    const b = new Builder(core);
    const [cb1, cb2] = this.theme.coreBase;
    b.p('hex', cb1, [0, 0.3, 0], [7, 0.6, 7], null, { flat: true });
    b.p('hex', cb2, [0, 0.75, 0], [5.2, 0.4, 5.2], null, { flat: true });
    b.p('hex', 0x7fd6ff, [0, 0.98, 0], [4.2, 0.1, 4.2], null, { glow: 1.2 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const pil = b.p('box', cb2, [Math.cos(a) * 3.3, 1.8, Math.sin(a) * 3.3], [0.6, 1.6, 0.6], [0, -a / D, 0]);
      b.a(pil, 'bob', { amp: 0.15, sp: 1.4, ph: i });
      const tip = b.p('oct', 0x7fe8ff, [Math.cos(a) * 3.3, 3.0, Math.sin(a) * 3.3], 0.5, null, { glow: 2 });
      b.a(tip, 'bob', { amp: 0.2, sp: 1.4, ph: i });
    }
    const crystal = b.p('oct', 0x8ff4ff, [0, 4.2, 0], [2.4, 3.8, 2.4], null, { emissive: 0x2ad8ff, ei: 0.9, flat: true });
    b.a(crystal, 'spin', { sp: 0.6 });
    b.a(crystal, 'bob', { amp: 0.25, sp: 1.3 });
    const heart = b.p('ico', 0xffffff, [0, 4.2, 0], 0.9, null, { glow: 4 });
    b.a(heart, 'spin', { ax: 'x', sp: 1.2 });
    const r1 = b.g([0, 4.2, 0], [70, 0, 0]);
    b.p('torusThin', 0x7fe8ff, [0, 0, 0], 4.2, null, { glow: 2.5, parent: r1 });
    b.a(r1, 'spin', { ax: 'y', sp: 0.9 });
    const r2 = b.g([0, 4.2, 0], [0, 0, 60]);
    b.p('torusThin', 0xffffff, [0, 0, 0], 5, null, { glow: 2, parent: r2 });
    b.a(r2, 'spin', { ax: 'x', sp: -0.6 });
    for (let i = 0; i < 4; i++) {
      const s = b.p('tet', 0xbff6ff, [0, 4.2, 0], 0.6, null, { glow: 1.6 });
      b.a(s, 'orbit', { r: 3.2, sp: 1.1, ph: (i / 4) * 6.28, amp: 0.6 });
    }
    this.cores.push(core);
    this.coreCrystals.push(crystal);
    this.group.add(core);
    this.animated.push(core);
    this.obstacles.push({ x: end.x, z: end.z, r: 4 });
  }

  // The Core a road leads to (leak effects play there).
  coreFor(pathIndex) {
    return this.cores ? this.cores[this.coreOfPath[pathIndex] ?? 0] || this.core : this.core;
  }

  update(dt, t) {
    if (this.headless) return;
    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 700) c.position.x = -700;
    }
    const ctx = { t };
    for (const o of this.animated) animate(o, ctx);
    if (this.decor) animate(this.decor, ctx);
  }

  dispose() {
    this.scene.remove(this.group);
    this.group.traverse((o) => {
      if (o.isMesh || o.isInstancedMesh) {
        if (o.geometry && !Object.values(G).includes(o.geometry)) o.geometry.dispose();
      }
    });
    this.field.texture.dispose();
  }
}
