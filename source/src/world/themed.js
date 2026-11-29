// 1.5 world dressing for the Magma Wastes and Clockwork Works themes: props around the field,
// ground scatter, rocks/crates, horizon silhouettes, map features, road crossings and ambient particles.
// Everything is merged/instanced to keep draw calls low, like the grassland world.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BOUNDS, PATH_HALF } from '../data/maps.js';
import { toon, glow, TIME } from '../engine/materials.js';
import { G, D } from '../engine/model.js';
import { Path } from './path.js';
import { rng, hashStr, fbm } from './noise.js';

// ---------------------------------------------------------------- geometry helpers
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
const part = (g, color, t) => xf(colored(G[g], color), t);
const merge = (list) => mergeGeometries(list);

// ---------------------------------------------------------------- prop sets (placed around + sparsely inside the field)
// Each variant: geo (vertex coloured), optional glow points [x, y, z, size, color], weight, obstacle radius.
function lavaProps() {
  const ROCK = 0x3a3234, ROCK2 = 0x2c2527, OBS = 0x221a26, OBS2 = 0x34283c, ASH = 0x5e524e, CHAR = 0x241c1c;
  const branches = [];
  for (let i = 0; i < 4; i++) branches.push(part('box', CHAR, { p: [Math.cos(i * 1.7) * 0.5, 2.2 + i * 0.45, Math.sin(i * 1.7) * 0.5], s: [0.16, 1.4 - i * 0.15, 0.16], r: [Math.sin(i) * 40, i * 70, 35 + i * 8] }));
  return {
    charred: { w: 0.22, rad: 1.0, geo: merge([part('cyl8', CHAR, { p: [0, 1.5, 0], s: [0.42, 3.0, 0.42] }), part('cone6', CHAR, { p: [0, 3.2, 0], s: [0.3, 0.8, 0.3] }), ...branches]), glow: [[0, 0.15, 0, 0.35, 0xff6a1a]] },
    spire: {
      w: 0.24, rad: 1.4,
      geo: merge([part('oct', OBS, { p: [0, 2.6, 0], s: [1.5, 5.2, 1.5] }), part('oct', OBS2, { p: [0.9, 1.5, 0.3], s: [0.9, 3.0, 0.9], r: [0, 20, 14] }), part('oct', OBS, { p: [-0.7, 1.1, -0.4], s: [0.8, 2.2, 0.8], r: [10, 0, -16] }), part('dod', ROCK2, { p: [0, 0.2, 0], s: [2.4, 0.6, 2.2] })]),
      glow: [[0.3, 0.6, 0.6, 0.32, 0xff7a1a], [-0.5, 0.4, -0.2, 0.22, 0xffb347]],
    },
    basalt: {
      w: 0.24, rad: 1.6,
      geo: merge([0, 1, 2, 3, 4, 5, 6].map((i) => {
        const a = i * 0.9, rr = i ? 0.95 : 0, h = 1.6 + ((i * 37) % 7) * 0.45;
        return part('hex', i % 2 ? ROCK : ROCK2, { p: [Math.cos(a) * rr, h / 2, Math.sin(a) * rr], s: [0.95, h, 0.95] });
      }).concat([part('hex', ASH, { p: [0, 1.6 + 0.02, 0], s: [0.96, 0.05, 0.96] })])),
      glow: [],
    },
    ashmound: { w: 0.18, rad: 1.2, geo: merge([part('dod', ASH, { p: [0, 0.4, 0], s: [2.4, 1.1, 2.0] }), part('dod', 0x6e625c, { p: [0.8, 0.25, 0.3], s: [1.2, 0.6, 1.1] }), part('dod', ROCK, { p: [-0.7, 0.3, -0.5], s: [1.0, 0.7, 0.9] })]), glow: [] },
    emberrock: { w: 0.12, rad: 1.1, geo: merge([part('dod', ROCK2, { p: [0, 0.55, 0], s: [1.8, 1.3, 1.6] }), part('dod', ROCK, { p: [0.5, 0.3, 0.4], s: [0.9, 0.7, 0.8] })]), glow: [[0, 1.15, 0, 0.5, 0xff5a1a], [0.3, 0.9, 0.5, 0.28, 0xffc23a]] },
  };
}

function clockProps() {
  const STEEL = 0x7d838c, STEEL2 = 0x5a5f68, DARK = 0x3a3d44, BRASS = 0xc49a4a, BRICK = 0x8a4a3a, BRICK2 = 0x6e3a2e, RED = 0xb8402a;
  const girder = [];
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) girder.push(part('box', BRASS, { p: [x, 3.5, z], s: [0.18, 7, 0.18] }));
  for (let k = 0; k < 4; k++) {
    girder.push(part('box', STEEL2, { p: [0, 1 + k * 1.7, -0.8], s: [1.8, 0.12, 0.12], r: [0, 0, k % 2 ? 40 : -40] }));
    girder.push(part('box', STEEL2, { p: [0.8, 1 + k * 1.7, 0], s: [0.12, 0.12, 1.8], r: [k % 2 ? 40 : -40, 0, 0] }));
  }
  girder.push(part('box', DARK, { p: [0, 7.1, 0], s: [2.1, 0.25, 2.1] }));
  return {
    chimney: { w: 0.2, rad: 1.6, geo: merge([part('cyl', BRICK, { p: [0, 4.5, 0], s: [2.0, 9, 2.0] }), part('cyl', BRICK2, { p: [0, 9.2, 0], s: [2.3, 0.6, 2.3] }), part('cyl', DARK, { p: [0, 9.55, 0], s: [1.6, 0.2, 1.6] }), part('cyl', BRICK2, { p: [0, 3, 0], s: [2.1, 0.3, 2.1] }), part('box', STEEL2, { p: [0, 0.4, 0], s: [2.8, 0.8, 2.8] })]), glow: [[0, 9.7, 0, 0.7, 0xff8a3a]] },
    tank: { w: 0.18, rad: 2.4, geo: merge([part('cyl', STEEL, { p: [0, 1.7, 0], s: [4.2, 3.4, 4.2] }), part('hemi', 0x9aa0a8, { p: [0, 3.4, 0], s: [4.2, 1.6, 4.2] }), part('torusThin', DARK, { p: [0, 1.0, 0], s: [4.3, 4.3, 3], r: [90, 0, 0] }), part('torusThin', DARK, { p: [0, 2.6, 0], s: [4.3, 4.3, 3], r: [90, 0, 0] }), part('box', DARK, { p: [2.15, 2, 0], s: [0.1, 4, 0.5] })]), glow: [] },
    girder: { w: 0.16, rad: 1.3, geo: merge(girder), glow: [[0, 7.5, 0, 0.35, 0xff3a2a]] },
    lamp: { w: 0.14, rad: 0.6, geo: merge([part('cyl8', DARK, { p: [0, 1.7, 0], s: [0.16, 3.4, 0.16] }), part('box', DARK, { p: [0.4, 3.35, 0], s: [0.9, 0.1, 0.1] }), part('cone6', BRASS, { p: [0.8, 3.2, 0], s: [0.5, 0.35, 0.5] }), part('cyl', DARK, { p: [0, 0.1, 0], s: [0.6, 0.2, 0.6] })]), glow: [[0.8, 2.98, 0, 0.3, 0xffd27a]] },
    pipestack: {
      w: 0.18, rad: 1.4,
      geo: merge([part('cyl', STEEL, { p: [-0.6, 2.2, 0], s: [0.7, 4.4, 0.7] }), part('cyl', STEEL2, { p: [0.4, 1.6, 0.3], s: [0.6, 3.2, 0.6] }), part('cyl', BRASS, { p: [0.2, 2.8, -0.6], s: [0.5, 5.6, 0.5] }), part('sphere', STEEL, { p: [-0.6, 4.4, 0], s: 0.75 }), part('torusThin', RED, { p: [0.4, 2.6, 0.62], s: [0.7, 0.7, 2] }), part('box', DARK, { p: [0, 0.2, 0], s: [2.2, 0.4, 1.8] })]),
      glow: [],
    },
    cogpost: { w: 0.14, rad: 1.4, geo: merge([part('box', DARK, { p: [0, 1.6, 0], s: [0.4, 3.2, 0.4] }), part('gear', BRASS, { p: [0, 3.4, 0.3], s: [3.2, 3.2, 0.5], r: [0, 0, 10] }), part('cyl', DARK, { p: [0, 3.4, 0.3], s: [0.5, 0.7, 0.5], r: [90, 0, 0] }), part('box', STEEL2, { p: [0, 0.15, 0], s: [1.4, 0.3, 1.4] })]), glow: [] },
  };
}

// Instanced props in a ring around the play field (plus a few inside, which become obstacles).
export function themedProps(world) {
  const r = world.r;
  const kind = world.theme.id;
  const V = kind === 'lava' ? lavaProps() : clockProps();
  const names = Object.keys(V);
  const total = names.reduce((a, n) => a + V[n].w, 0);
  const pick = () => {
    let v = r() * total;
    for (const n of names) if ((v -= V[n].w) <= 0) return n;
    return names[0];
  };
  const lists = Object.fromEntries(names.map((n) => [n, []]));
  const count = Math.floor(200 * (world.map.treeDensity ?? 1));
  for (let i = 0; i < count; i++) {
    const s = world._spot((u, v) => {
      const x = -120 + u * 240, z = -95 + v * 170;
      const inPlay = Math.abs(x) < BOUNDS.maxX - 1 && Math.abs(z) < BOUNDS.maxZ - 1;
      if (inPlay && r() > 0.05) return null;
      if (!world._clear(x, z, inPlay ? 6 : 4.5, 2)) return null;
      if (z > 36 && r() > 0.25) return null;
      return [x, z, inPlay];
    });
    if (!s) continue;
    const [x, z, inPlay] = s;
    const n = pick();
    const sc = (inPlay ? 0.8 : 1) * (0.8 + r() * 0.6);
    lists[n].push({ x, z, sc, rot: r() * 6.28 });
    if (inPlay) world.obstacles.push({ x, z, r: V[n].rad * sc });
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color();
  const glowPts = [];
  for (const n of names) {
    const L = lists[n];
    if (!L.length) continue;
    const im = new THREE.InstancedMesh(V[n].geo, toon(0xffffff, { vc: true, flat: true }), L.length);
    L.forEach((t, i) => {
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), t.rot);
      v.set(t.x, world.height(t.x, t.z) - 0.1, t.z);
      sc.setScalar(t.sc);
      m4.compose(v, q, sc);
      im.setMatrixAt(i, m4);
      col.setHSL(0, 0, 0.85 + r() * 0.25);
      im.setColorAt(i, col);
      for (const [gx, gy, gz, gs, gc] of V[n].glow) {
        const p = new THREE.Vector3(gx, gy, gz).multiplyScalar(t.sc).applyQuaternion(q).add(v);
        glowPts.push({ p, s: gs * t.sc, c: gc });
      }
    });
    im.castShadow = true;
    world.group.add(im);
  }
  if (glowPts.length) {
    const im = new THREE.InstancedMesh(G.oct, glow(0xffffff, 2.2), glowPts.length);
    glowPts.forEach((g, i) => {
      m4.compose(g.p, q.identity(), sc.setScalar(g.s));
      im.setMatrixAt(i, m4);
      im.setColorAt(i, col.set(g.c));
    });
    world.group.add(im);
  }
}

// ---------------------------------------------------------------- rocks / crates
export function themedRocks(world) {
  const r = world.r;
  const L = [];
  for (let i = 0; i < 90; i++) {
    const s = world._spot((u, v) => {
      const x = -100 + u * 200, z = -80 + v * 140;
      if (!world._clear(x, z, 3.2, 1.2)) return null;
      const inPlay = Math.abs(x) < BOUNDS.maxX && Math.abs(z) < BOUNDS.maxZ;
      if (inPlay && r() > 0.35) return null;
      return [x, z, inPlay];
    });
    if (!s) continue;
    const [x, z, inPlay] = s;
    const size = inPlay ? 0.45 + r() * 0.8 : 0.6 + r() * 2.0;
    L.push({ x, z, size, k: r() });
    if (inPlay && size > 0.9) world.obstacles.push({ x, z, r: size * 0.8 });
  }
  let geos;
  if (world.theme.id === 'lava') {
    geos = [
      merge([part('dod', 0x3a3234, { p: [0, 0.25, 0], s: [1.2, 0.8, 1] }), part('dod', 0x4a4044, { p: [0.45, 0.12, 0.3], s: [0.55, 0.4, 0.5] })]),
      merge([part('oct', 0x241c2a, { p: [0, 0.5, 0], s: [0.7, 1.4, 0.7], r: [12, 0, 8] }), part('oct', 0x34283c, { p: [0.35, 0.3, 0.2], s: [0.4, 0.8, 0.4], r: [-14, 0, 20] })]),
    ];
  } else {
    geos = [
      merge([part('box', 0x9b6a3f, { p: [0, 0.45, 0], s: [0.9, 0.9, 0.9] }), part('box', 0x6e4a2a, { p: [0, 0.45, 0.46], s: [0.92, 0.12, 0.02] }), part('box', 0x6e4a2a, { p: [0, 0.45, -0.46], s: [0.92, 0.12, 0.02] }), part('box', 0x9b6a3f, { p: [0.25, 1.05, 0.1], s: [0.5, 0.3, 0.5], r: [0, 25, 0] })]),
      merge([part('cyl', 0xb8402a, { p: [0, 0.5, 0], s: [0.7, 1.0, 0.7] }), part('torusThin', 0x3a3d44, { p: [0, 0.25, 0], s: [0.72, 0.72, 2], r: [90, 0, 0] }), part('torusThin', 0x3a3d44, { p: [0, 0.75, 0], s: [0.72, 0.72, 2], r: [90, 0, 0] }), part('cyl', 0x2f6db8, { p: [0.75, 0.45, 0.2], s: [0.6, 0.9, 0.6] })]),
    ];
  }
  geos.forEach((geo, gi) => {
    const sub = L.filter((t) => (t.k < 0.55 ? 0 : 1) === gi);
    if (!sub.length) return;
    const im = new THREE.InstancedMesh(geo, toon(0xffffff, { vc: true, flat: true }), sub.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color();
    sub.forEach((t, i) => {
      e.set(world.theme.id === 'lava' ? r() * 0.3 : 0, r() * 6.28, world.theme.id === 'lava' ? r() * 0.3 : 0);
      q.setFromEuler(e);
      m4.compose(new THREE.Vector3(t.x, world.height(t.x, t.z) - 0.05, t.z), q, new THREE.Vector3(t.size, t.size * (0.75 + r() * 0.4), t.size));
      im.setMatrixAt(i, m4);
      col.setHSL(0, 0, 0.8 + r() * 0.3);
      im.setColorAt(i, col);
    });
    im.castShadow = true;
    world.group.add(im);
  });
}

// ---------------------------------------------------------------- ground scatter (replaces grass + flowers)
export function themedScatter(world) {
  const r = rng(hashStr(world.map.id + 'scatter'));
  const f = world.field;
  const free = (x, z, gap) => f.path(x, z) > PATH_HALF + gap && f.water(x, z) > 0.6;
  const place = (geoOrMat, n, gap, scale, fn) => {
    const L = [];
    for (let i = 0; i < n * 5 && L.length < n; i++) {
      const cx = -64 + r() * 128, cz = -48 + r() * 96;
      if (!free(cx, cz, gap)) continue;
      if (fbm(cx * 0.07 + 3, cz * 0.07) < 0.42) continue;
      L.push([cx, cz]);
    }
    return L;
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const inst = (geo, mat, L, scl, tint) => {
    const im = new THREE.InstancedMesh(geo, mat, L.length);
    L.forEach(([x, z], i) => {
      e.set(r() * 0.6, r() * 6.28, r() * 0.6);
      q.setFromEuler(e);
      const k = scl[0] + r() * (scl[1] - scl[0]);
      m4.compose(v.set(x, world.height(x, z) + 0.02, z), q, s.set(k, k, k));
      im.setMatrixAt(i, m4);
      if (tint) im.setColorAt(i, col.set(tint[Math.floor(r() * tint.length)]));
    });
    world.group.add(im);
    return im;
  };
  if (world.theme.id === 'lava') {
    inst(G.oct, glow(0xffffff, 1.4), place(null, 450, 0.5), [0.1, 0.2], [0xff5a1a, 0xff8a2a, 0xffc23a]);
    inst(colored(G.tet, 0x241c2a), toon(0xffffff, { vc: true, flat: true }), place(null, 1000, 0.6), [0.25, 0.6], [0xffffff, 0xd8d0e0]);
    inst(colored(G.dod, 0x5e524e), toon(0xffffff, { vc: true, flat: true }), place(null, 900, 0.5), [0.15, 0.4], [0xffffff, 0xcfc6c0]);
  } else {
    const bolt = merge([part('hex', 0x8a9098, { p: [0, 0.06, 0], s: [0.5, 0.12, 0.5] }), part('cyl8', 0x6b6f78, { p: [0, 0.2, 0], s: [0.18, 0.3, 0.18] })]);
    inst(bolt, toon(0xffffff, { vc: true, flat: true }), place(null, 1500, 0.4), [0.5, 1.0], [0xffffff, 0xe0d0a0]);
    inst(colored(G.box, 0x6b6f78), toon(0xffffff, { vc: true, flat: true }), place(null, 180, 0.6), [0.3, 0.6], [0xffffff, 0xd8d0c0]);
    inst(colored(G.gear6, 0xc49a4a), toon(0xffffff, { vc: true, flat: true }), place(null, 350, 0.6), [0.3, 0.6], [0xffffff, 0x9aa0a8]);
  }
}

// ---------------------------------------------------------------- horizon (volcanoes / factory skyline)
export function themedHorizon(world) {
  const r = world.r;
  const parts = [], glows = [];
  if (world.theme.id === 'lava') {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + r() * 0.2;
      const dist = 520 + r() * 260, hgt = 100 + r() * 170, rad = 100 + r() * 90;
      const x = Math.cos(a) * dist, z = Math.sin(a) * dist;
      parts.push(xf(colored(G.cone6, i % 3 === 0 ? 0x3a2e2e : 0x2e2426), { p: [x, hgt / 2 - 10, z], s: [rad, hgt, rad], r: [0, r() * 60, 0] }));
      if (i % 2 === 0) glows.push({ p: [x, hgt - 12, z], s: [rad * 0.22, 4, rad * 0.22] });
    }
  } else {
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * Math.PI * 2 + r() * 0.05;
      const dist = 480 + r() * 240, w = 30 + r() * 60, hgt = 40 + r() * 140;
      const x = Math.cos(a) * dist, z = Math.sin(a) * dist;
      parts.push(xf(colored(G.box, i % 3 ? 0x4a505c : 0x5a6070), { p: [x, hgt / 2 - 10, z], s: [w, hgt, w * 0.8], r: [0, -a / D, 0] }));
      if (i % 4 === 0) {
        parts.push(xf(colored(G.cyl, 0x6e3a2e), { p: [x + 10, hgt + 30, z], s: [10, 80, 10] }));
        glows.push({ p: [x + 10, hgt + 70, z], s: [6, 2, 6] });
      }
    }
  }
  world.group.add(new THREE.Mesh(merge(parts), toon(0xffffff, { vc: true, flat: true, rim: false })));
  if (glows.length) {
    const m = merge(glows.map((g) => xf(G.cyl.clone(), { p: g.p, s: g.s })));
    world.group.add(new THREE.Mesh(m, glow(world.theme.id === 'lava' ? 0xff5a1a : 0xff8a3a, 1.6)));
  }
}

// ---------------------------------------------------------------- road crossings over lava / coolant
// Liquids are kept off the road (see Field), so a crossing is a causeway: give it railings on both sides.
export function themedCrossings(world, b) {
  const f = world.field;
  const done = [];
  const lava = world.theme.id === 'lava';
  for (const p of world.paths) {
    for (let i = 4; i < p.pts.length - 4; i += 2) {
      const a = p.pts[i];
      if (f.water(a.x, a.z) > PATH_HALF + 3.2) continue;
      // only where liquid lies on BOTH sides of the road (a real crossing)
      const t = p.pts[i + 1].clone().sub(p.pts[i - 1]).normalize();
      const nx = -t.z, nz = t.x;
      const off = PATH_HALF + 2.2;
      if (f.water(a.x + nx * off, a.z + nz * off) > 0.6 || f.water(a.x - nx * off, a.z - nz * off) > 0.6) continue;
      if (done.some((d) => Math.hypot(d.x - a.x, d.z - a.z) < 7)) continue;
      done.push(a);
      const ang = Math.atan2(t.x, t.z);
      for (const sd of [-1, 1]) {
        for (let k = -3; k <= 3; k++) {
          const px = a.x + nx * sd * (PATH_HALF + 0.45) + t.x * k * 1.1, pz = a.z + nz * sd * (PATH_HALF + 0.45) + t.z * k * 1.1;
          const y = world.height(px, pz);
          b.p('box', lava ? 0x2a2326 : 0x3a3d44, [px, y + 0.5, pz], [0.22, 1.0, 0.22]);
          if (!lava && k % 2 === 0) b.p('box', 0xffc24a, [px, y + 0.2, pz], [0.24, 0.16, 0.24]);
        }
        const cx = a.x + nx * sd * (PATH_HALF + 0.45), cz = a.z + nz * sd * (PATH_HALF + 0.45);
        const y = world.height(cx, cz);
        b.p('box', lava ? 0x4a4044 : 0xffc24a, [cx, y + 0.95, cz], [0.14, 0.14, 7.0], [0, ang / D, 0]);
        b.p('box', lava ? 0x3a3234 : 0x5a5f68, [cx, y + 0.55, cz], [0.1, 0.1, 7.0], [0, ang / D, 0]);
        if (lava) for (const k of [-3, 3]) b.p('oct', 0xff7a1a, [cx + t.x * k * 1.1, y + 1.15, cz + t.z * k * 1.1], 0.22, null, { glow: 2 });
      }
    }
  }
}

// ---------------------------------------------------------------- map features
export function themedFeatures(world, b) {
  const f = world.map.features || [];
  const r = world.r;
  const ground = (x, z) => world.height(x, z);
  const place = (x, z, rad) => world.obstacles.push({ x, z, r: rad });
  const spot = (gap, tries = 80, area = [46, 30]) => world._spot((u, v) => {
    const x = -area[0] + u * area[0] * 2, z = -area[1] + v * area[1] * 2;
    return world._clear(x, z, gap) ? [x, z] : null;
  }, tries);

  // ------------------------------------------------ lava
  if (f.includes('obsidian')) {
    for (let k = 0; k < 6; k++) {
      const s = spot(6);
      if (!s) continue;
      const [cx, cz] = s;
      const n = 3 + Math.floor(r() * 3);
      for (let i = 0; i < n; i++) {
        const x = cx + (r() - 0.5) * 3, z = cz + (r() - 0.5) * 3;
        const h = 2 + r() * 3.5;
        b.p('oct', i % 2 ? 0x241c2a : 0x34283c, [x, ground(x, z) + h * 0.42, z], [0.9 + r() * 0.6, h, 0.9 + r() * 0.6], [r() * 20 - 10, r() * 90, r() * 20 - 10], { flat: true, gloss: true });
      }
      b.p('oct', 0xff6a1a, [cx, ground(cx, cz) + 0.3, cz], 0.5, null, { glow: 2.2 });
      place(cx, cz, 2.2);
    }
  }
  if (f.includes('pillars')) {
    for (let k = 0; k < 5; k++) {
      const s = spot(5.5);
      if (!s) continue;
      const [cx, cz] = s;
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05, rr = i ? 1.0 : 0, h = 2 + ((i * 53 + k * 17) % 9) * 0.5;
        const x = cx + Math.cos(a) * rr, z = cz + Math.sin(a) * rr;
        b.p('hex', i % 2 ? 0x3a3234 : 0x2c2527, [x, ground(x, z) + h / 2, z], [1.0, h, 1.0], null, { flat: true });
        b.p('hex', 0x5e524e, [x, ground(x, z) + h + 0.03, z], [1.02, 0.06, 1.02]);
      }
      place(cx, cz, 2.0);
    }
  }
  if (f.includes('geysers')) {
    for (let k = 0; k < 4; k++) {
      const s = spot(5);
      if (!s) continue;
      const [x, z] = s;
      const y = ground(x, z);
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        b.p('dod', 0x3a3234, [x + Math.cos(a) * 1.3, y + 0.3, z + Math.sin(a) * 1.3], [0.8, 0.6, 0.7], [0, a / D, 0], { flat: true });
      }
      b.p('disc', 0xff7a1a, [x, y + 0.12, z], 1.4, null, { glow: 2.2 });
      const plume = b.g([x, y + 0.2, z]);
      b.a(plume, 'pulse', { amp: 0.35, sp: 2.2, ph: k });
      b.p('cone', 0xff8a2a, [0, 1.4, 0], [0.9, 2.8, 0.9], null, { parent: plume, glow: 2.4, opacity: 0.85 });
      b.p('cone', 0xffe27a, [0, 1.1, 0], [0.45, 2.0, 0.45], null, { parent: plume, glow: 3 });
      for (let i = 0; i < 3; i++) {
        const ash = b.p('sphere', 0x5a4a48, [0, 3.4 + i * 1.1, 0], 0.9 + i * 0.35, null, { parent: plume, opacity: 0.55, soft: true });
        b.a(ash, 'float', { amp: 0.4, sp: 1.2, ph: i });
      }
      place(x, z, 1.8);
    }
  }
  if (f.includes('braziers')) {
    for (const p of world.paths) {
      for (let i = 30; i < p.pts.length - 30; i += 55) {
        const a = p.pts[i], t = p.pts[i + 1].clone().sub(a).normalize();
        const sd = (i / 55) % 2 ? 1 : -1;
        const x = a.x - t.z * sd * (PATH_HALF + 2.2), z = a.z + t.x * sd * (PATH_HALF + 2.2);
        if (world.field.path(x, z) < PATH_HALF + 1.6 || world.field.water(x, z) < 1) continue;
        const y = ground(x, z);
        for (let l = 0; l < 3; l++) {
          const la = (l / 3) * Math.PI * 2;
          b.p('box', 0x2a2326, [x + Math.cos(la) * 0.35, y + 0.5, z + Math.sin(la) * 0.35], [0.1, 1.0, 0.1], [Math.sin(la) * 12, 0, -Math.cos(la) * 12]);
        }
        b.p('frustum', 0x3a3234, [x, y + 1.1, z], [1.0, 0.45, 1.0], [180, 0, 0]);
        const fire = b.g([x, y + 1.3, z]);
        b.a(fire, 'pulse', { amp: 0.25, sp: 6, ph: i });
        b.p('cone', 0xff7a1a, [0, 0.35, 0], [0.6, 0.9, 0.6], null, { parent: fire, glow: 2.6 });
        b.p('cone', 0xffe27a, [0, 0.25, 0], [0.3, 0.6, 0.3], null, { parent: fire, glow: 3.2 });
        place(x, z, 0.8);
      }
    }
  }
  if (f.includes('skeleton')) {
    // the bones of something enormous: a long spine, arching ribs, a tail and a horned skull
    const s = spot(12.5, 200, [30, 18]);
    if (s) {
      const [cx, cz] = s;
      const ang = r() * Math.PI;
      const BONE = 0xe8dcc4, BONE2 = 0xcfc2a6;
      const dir = [Math.cos(ang), Math.sin(ang)];
      for (let i = -6; i <= 5; i++) {
        const x = cx + dir[0] * i * 2.0, z = cz + dir[1] * i * 2.0;
        const tail = i < -2 ? 1 - (-2 - i) * 0.18 : 1;
        const y = ground(x, z) + 1.0 + Math.cos(i * 0.25) * 0.9 * tail;
        b.p('oct', i % 2 ? BONE : BONE2, [x, y, z], [1.7 * tail, 1.5 * tail, 1.9 * tail], [0, -ang / D, 0], { flat: true });
        b.p('cone', BONE2, [x, y + 1.1 * tail, z], [0.4 * tail, 1.2 * tail, 0.4 * tail], [0, 0, 0], { flat: true });
        if (i >= -2 && i <= 3) {
          const rib = b.g([x, ground(x, z) + 0.2, z], [0, -ang / D, 0]);
          const k = 1 - Math.abs(i - 0.5) * 0.12;
          b.p('arc', i % 2 ? BONE : BONE2, [0, 0, 0], [7.5 * k, 8.5 * k, 3.2], [0, 90, 0], { parent: rib, flat: true });
        }
        place(x, z, 1.6 * tail);
      }
      for (const [i, sd] of [[-1, -1], [-1, 1], [3, -1], [3, 1]]) {
        // claws resting beside the ribs
        const x = cx + dir[0] * i * 2.0 - dir[1] * sd * 4.6, z = cz + dir[1] * i * 2.0 + dir[0] * sd * 4.6;
        for (let c = 0; c < 3; c++) b.p('cone', BONE2, [x + dir[0] * (c - 1) * 0.6, ground(x, z) + 0.3, z + dir[1] * (c - 1) * 0.6], [0.35, 1.4, 0.35], [70, -ang / D + sd * 90, 0]);
      }
      const hx = cx + dir[0] * 13.2, hz = cz + dir[1] * 13.2, hy = ground(hx, hz);
      const skull = b.g([hx, hy + 1.4, hz], [0, -ang / D + 90, 0]);
      b.p('box', BONE, [0, 0.9, 0], [3.4, 2.6, 4.2], null, { parent: skull, flat: true });
      b.p('wedge', BONE2, [0, 0.2, 3.1], [2.8, 1.4, 3.0], null, { parent: skull, flat: true });
      b.p('box', BONE2, [0, -0.6, 2.4], [2.6, 0.5, 3.6], [8, 0, 0], { parent: skull, flat: true });
      for (const sd of [-1, 1]) {
        b.p('cone', BONE2, [sd * 1.3, 2.4, -1.0], [0.7, 3.6, 0.7], [-55, 0, sd * 28], { parent: skull, flat: true });
        b.p('sphere', 0x24181a, [sd * 0.9, 1.4, 1.9], 0.8, null, { parent: skull });
        b.p('sphere', 0xff5a1a, [sd * 0.9, 1.4, 2.15], 0.42, null, { parent: skull, glow: 2.8 });
        for (let t = 0; t < 3; t++) b.p('cone', 0xf4ecdc, [sd * (0.5 + t * 0.35), -0.2, 4.2 - t * 0.6], [0.22, 0.6, 0.22], [180, 0, 0], { parent: skull });
      }
      place(hx, hz, 3.0);
    }
  }
  if (f.includes('volcano')) {
    const x = (r() - 0.5) * 50, z = -52;
    const y = ground(x, z);
    b.p('cone6', 0x2e2426, [x, y + 9, z], [36, 22, 30], null, { flat: true });
    b.p('cone6', 0x3a2e2e, [x + 6, y + 6, z + 4], [22, 14, 18], null, { flat: true });
    b.p('cyl', 0xff5a1a, [x, y + 19.6, z], [7, 0.6, 6], null, { glow: 2.4 });
    for (let i = 0; i < 4; i++) {
      const a = -0.6 + i * 0.4;
      b.p('box', 0xff7a1a, [x + Math.sin(a) * 7, y + 12, z + 6 + Math.cos(a) * 2], [0.7, 14, 0.4], [-38, a / D, 0], { glow: 2 });
    }
    for (let i = 0; i < 6; i++) {
      const sm = b.p('sphere', 0x4a3c3c, [x + (r() - 0.5) * 6, y + 25 + i * 4.5, z + (r() - 0.5) * 4], 5 + i * 1.6, null, { opacity: 0.7, soft: true });
      b.a(sm, 'float', { amp: 1.2, sp: 0.35, ph: i });
    }
  }

  // ------------------------------------------------ clockwork
  if (f.includes('gears')) {
    for (let k = 0; k < 4; k++) {
      const s = spot(7.5);
      if (!s) continue;
      const [x, z] = s;
      const y = ground(x, z);
      const ang = r() * 180;
      const rig = b.g([x, y, z], [0, ang, 0]);
      b.p('box', 0x3a3d44, [0, 0.3, 0], [4.6, 0.6, 1.6], null, { parent: rig });
      for (const sd of [-1, 1]) b.p('box', 0x4a4e56, [sd * 0.5, 2.0, 0], [0.4, 3.4, 0.6], null, { parent: rig });
      const big = b.g([0, 3.6, 0], null, rig);
      b.a(big, 'spin', { ax: 'z', sp: 0.5 });
      b.p('gear', k % 2 ? 0xc49a4a : 0x8a9098, [0, 0, 0], [6.2, 6.2, 0.9], null, { parent: big, gloss: true });
      b.p('cyl', 0x3a3d44, [0, 0, 0], [1.2, 1.2, 1.2], [90, 0, 0], { parent: big });
      const small = b.g([3.9, 1.6, 0.15], null, rig);
      b.a(small, 'spin', { ax: 'z', sp: -1.2 });
      b.p('gear', 0xc49a4a, [0, 0, 0], [2.8, 2.8, 0.7], null, { parent: small, gloss: true });
      place(x, z, 3.3);
    }
  }
  if (f.includes('pipes')) {
    for (let k = 0; k < 7; k++) {
      const s = spot(4.2);
      if (!s) continue;
      const [x0, z0] = s;
      const horiz = r() < 0.5;
      const len = 8 + r() * 10;
      let ok = true;
      for (let d = 0; d <= len; d += 1.5) {
        const x = x0 + (horiz ? d : 0), z = z0 + (horiz ? 0 : d);
        if (!world._clear(x, z, 3.4)) { ok = false; break; }
      }
      if (!ok) continue;
      const y = ground(x0, z0);
      const mx = x0 + (horiz ? len / 2 : 0), mz = z0 + (horiz ? 0 : len / 2);
      b.p('cyl', k % 2 ? 0x7d838c : 0xc49a4a, [mx, y + 0.9, mz], [0.9, len, 0.9], horiz ? [0, 0, 90] : [90, 0, 0], { gloss: true });
      for (let d = 0; d <= len; d += 4) {
        const x = x0 + (horiz ? d : 0), z = z0 + (horiz ? 0 : d);
        b.p('box', 0x3a3d44, [x, y + 0.45, z], [0.5, 0.9, 0.5]);
        b.p('torusThin', 0x3a3d44, [x, y + 0.9, z], [1.1, 1.1, 3], horiz ? [0, 90, 0] : [0, 0, 0]);
        world.obstacles.push({ x, z, r: 0.9 });
      }
      const vx = mx + (horiz ? 0 : 0.6), vz = mz + (horiz ? 0.6 : 0);
      const wheel = b.p('torusThin', 0xb8402a, [vx, y + 1.5, vz], [0.9, 0.9, 3], [90, 0, 0]);
      b.a(wheel, 'spin', { ax: 'z', sp: 0.4 });
    }
  }
  if (f.includes('vents')) {
    for (let k = 0; k < 6; k++) {
      const s = spot(4);
      if (!s) continue;
      const [x, z] = s;
      const y = ground(x, z);
      b.p('box', 0x3a3d44, [x, y + 0.08, z], [2.2, 0.16, 2.2]);
      for (let i = -2; i <= 2; i++) b.p('box', 0x5a5f68, [x + i * 0.4, y + 0.18, z], [0.12, 0.06, 2.0]);
      for (let i = 0; i < 4; i++) {
        const puff = b.p('sphere', 0xf2f2ee, [x + (r() - 0.5) * 0.6, y + 1 + i * 1.1, z + (r() - 0.5) * 0.6], 0.8 + i * 0.4, null, { opacity: 0.45 - i * 0.08, soft: true });
        b.a(puff, 'float', { amp: 0.5, sp: 1.6 + i * 0.3, ph: i * 1.3 + k });
        b.a(puff, 'pulse', { amp: 0.2, sp: 1.2, ph: i });
      }
      place(x, z, 1.2);
    }
  }
  if (f.includes('smokestacks')) {
    for (let k = 0; k < 3; k++) {
      const s = spot(6, 80, [44, 28]);
      if (!s) continue;
      const [x, z] = s;
      const y = ground(x, z);
      b.p('box', 0x4a4e56, [x, y + 0.6, z], [3.4, 1.2, 3.4]);
      b.p('cyl', 0x8a4a3a, [x, y + 7, z], [2.2, 12, 2.2], null, { flat: true });
      for (let i = 0; i < 3; i++) b.p('cyl', 0x6e3a2e, [x, y + 3 + i * 3.5, z], [2.35, 0.35, 2.35]);
      b.p('cyl', 0xff8a3a, [x, y + 13.05, z], [1.6, 0.1, 1.6], null, { glow: 1.8 });
      for (let i = 0; i < 4; i++) {
        const sm = b.p('sphere', 0x8a8a86, [x + i * 0.6, y + 14.5 + i * 1.6, z], 1.4 + i * 0.5, null, { opacity: 0.6, soft: true });
        b.a(sm, 'float', { amp: 0.6, sp: 0.7, ph: i + k });
      }
      place(x, z, 2.2);
    }
  }
  if (f.includes('clocktower')) {
    const s = spot(10, 160, [30, 18]);
    if (s) {
      const [x, z] = s;
      const y = ground(x, z);
      b.p('box', 0x5a5f68, [x, y + 0.5, z], [6.6, 1, 6.6], null, { flat: true });
      b.p('box', 0x8a6a4a, [x, y + 7, z], [4.6, 13, 4.6], null, { flat: true });
      b.p('box', 0xc49a4a, [x, y + 13.6, z], [5.2, 0.5, 5.2]);
      b.p('pyr', 0x3a3d44, [x, y + 16, z], [5.4, 4.4, 5.4]);
      b.p('oct', 0xffc24a, [x, y + 18.6, z], 0.6, null, { glow: 2.4 });
      for (let side = 0; side < 4; side++) {
        const a = side * Math.PI / 2;
        const fx = x + Math.sin(a) * 2.35, fz = z + Math.cos(a) * 2.35;
        b.p('cyl', 0xf4efe2, [fx, y + 10.5, fz], [3.2, 0.12, 3.2], [90, a / D, 0]);
        b.p('torusThin', 0xc49a4a, [fx, y + 10.5, fz], [3.3, 3.3, 3], [0, a / D, 0]);
        const hands = b.g([fx + Math.sin(a) * 0.1, y + 10.5, fz + Math.cos(a) * 0.1], [0, a / D, 0]);
        const hr = b.g([0, 0, 0], null, hands);
        b.a(hr, 'spin', { ax: 'z', sp: 0.05 });
        b.p('box', 0x24262b, [0, 0.55, 0], [0.18, 1.1, 0.06], null, { parent: hr });
        const mn = b.g([0, 0, 0.03], null, hands);
        b.a(mn, 'spin', { ax: 'z', sp: 0.6 });
        b.p('box', 0x24262b, [0, 0.75, 0], [0.12, 1.5, 0.05], null, { parent: mn });
      }
      place(x, z, 4.2);
    }
  }
  if (f.includes('pistons')) {
    for (let k = 0; k < 5; k++) {
      const s = spot(4.2);
      if (!s) continue;
      const [x, z] = s;
      const y = ground(x, z);
      b.p('box', 0x3a3d44, [x, y + 0.5, z], [2, 1, 2]);
      b.p('cyl', 0x7d838c, [x, y + 1.7, z], [1.3, 1.6, 1.3], null, { gloss: true });
      const rod = b.g([x, y + 2.4, z]);
      b.a(rod, 'bob', { amp: 0.8, sp: 2.2 + k * 0.3, ph: k });
      b.p('cyl8', 0xd8dde4, [0, 0.9, 0], [0.4, 1.8, 0.4], null, { parent: rod, gloss: true });
      b.p('box', 0xc49a4a, [0, 1.9, 0], [1.6, 0.4, 1.6], null, { parent: rod });
      place(x, z, 1.3);
    }
  }
  if (f.includes('tanks')) {
    for (let k = 0; k < 3; k++) {
      const s = spot(5.5);
      if (!s) continue;
      const [x, z] = s;
      const y = ground(x, z);
      b.p('cyl', 0x9aa0a8, [x, y + 2, z], [4.4, 4, 4.4], null, { gloss: true });
      b.p('hemi', 0xb4bac2, [x, y + 4, z], [4.4, 1.8, 4.4]);
      for (let i = 0; i < 2; i++) b.p('torusThin', 0x3a3d44, [x, y + 1 + i * 2, z], [4.5, 4.5, 3], [90, 0, 0]);
      b.p('box', 0x2fe0c8, [x + 2.2, y + 2, z], [0.08, 2.4, 0.5], null, { glow: 1.6 });
      place(x, z, 2.5);
    }
  }
  if (f.includes('cranes')) {
    const s = spot(8, 120, [34, 20]);
    if (s) {
      const [x, z] = s;
      const y = ground(x, z);
      const ang = r() * 180;
      const rig = b.g([x, y, z], [0, ang, 0]);
      for (const sd of [-1, 1]) {
        b.p('box', 0xffc24a, [sd * 4, 4, -0.8], [0.4, 8, 0.4], [10, 0, 0], { parent: rig });
        b.p('box', 0xffc24a, [sd * 4, 4, 0.8], [0.4, 8, 0.4], [-10, 0, 0], { parent: rig });
        world.obstacles.push({ x: x + Math.cos(-ang * D) * sd * 4, z: z + Math.sin(-ang * D) * sd * 4, r: 1.2 });
      }
      b.p('box', 0x24262b, [0, 8.1, 0], [9.4, 0.6, 0.8], null, { parent: rig });
      const trolley = b.g([0, 7.6, 0], null, rig);
      b.a(trolley, 'swing', { ax: 'z', amp: 0.04, sp: 0.4 });
      b.p('box', 0x3a3d44, [0, 0, 0], [1.2, 0.6, 1.0], null, { parent: trolley });
      b.p('cyl8', 0x24262b, [0, -2, 0], [0.06, 4, 0.06], null, { parent: trolley });
      b.p('box', 0x9b6a3f, [0, -4.3, 0], [1.4, 1.2, 1.4], null, { parent: trolley });
    }
  }
}

// ---------------------------------------------------------------- ambient particles (rising embers / drifting steam)
const AMB_VERT = `
attribute vec4 aSeed; uniform float uTime; uniform float uRise; uniform float uH; uniform float uSize; varying float vA;
void main(){
  float t = fract(aSeed.w + uTime * uRise / uH);
  vec3 p = vec3(aSeed.x + sin(uTime * 0.6 + aSeed.w * 30.0) * 1.2, t * uH, aSeed.z + cos(uTime * 0.5 + aSeed.w * 21.0) * 1.2);
  vA = smoothstep(0.0, 0.12, t) * (1.0 - smoothstep(0.7, 1.0, t));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_PointSize = uSize * aSeed.y * (300.0 / -mv.z);
  gl_Position = projectionMatrix * mv;
}`;
const AMB_FRAG = `
uniform vec3 uCol; uniform float uSoft; varying float vA;
void main(){
  float d = length(gl_PointCoord - 0.5);
  float a = (1.0 - smoothstep(uSoft, 0.5, d)) * vA;
  if (a < 0.02) discard;
  gl_FragColor = vec4(uCol * a, a);
}`;
export function themedAmbient(world) {
  const lava = world.theme.id === 'lava';
  const n = lava ? 320 : 90;
  const r = rng(hashStr(world.map.id + 'amb'));
  const seeds = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    seeds[i * 4] = -62 + r() * 124;
    seeds[i * 4 + 1] = 0.5 + r();
    seeds[i * 4 + 2] = -46 + r() * 92;
    seeds[i * 4 + 3] = r();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4));
  const mat = new THREE.ShaderMaterial({
    vertexShader: AMB_VERT,
    fragmentShader: AMB_FRAG,
    uniforms: {
      uTime: TIME,
      uRise: { value: lava ? 1.4 : 0.5 },
      uH: { value: lava ? 16 : 10 },
      uSize: { value: lava ? 0.35 : 7.0 },
      uSoft: { value: lava ? 0.15 : 0.0 },
      uCol: { value: lava ? new THREE.Color(0xff8a2a).multiplyScalar(1.3) : new THREE.Color(0xf2f2ee).multiplyScalar(0.12) },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendEquation: THREE.AddEquation,
    blendSrc: THREE.OneFactor,
    blendDst: lava ? THREE.OneFactor : THREE.OneMinusSrcAlphaFactor,
    blendSrcAlpha: THREE.ZeroFactor,
    blendDstAlpha: THREE.OneFactor,
  });
  const pts = new THREE.Points(geo, mat);
  pts.frustumCulled = false;
  pts.renderOrder = 5;
  world.group.add(pts);
}
