// Cel / toon materials with a shared rim light, cached by colour + options.
import * as THREE from 'three';

function makeGradient(vals) {
  const d = new Uint8Array(vals.map((v) => Math.round(v * 255)));
  const t = new THREE.DataTexture(d, vals.length, 1, THREE.RedFormat);
  t.minFilter = THREE.NearestFilter;
  t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
}

export const GRADIENT = makeGradient([0.16, 0.34, 0.86, 1.0]);
export const GRADIENT_SOFT = makeGradient([0.35, 0.55, 0.9, 1.0]);
export const RIM = { value: new THREE.Color(0xfff3d6).multiplyScalar(0.38) };
export const TIME = { value: 0 };

// Injects a stylised rim light and (optionally) an outline-mask alpha of 0.
export function patchToon(mat, { rim = true, noMask = false, gloss = false, extraKey = '', vert, frag } = {}) {
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = RIM;
    sh.uniforms.uTime = TIME;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;\nuniform float uTime;');
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;');
    if (rim) {
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{ vec3 vd = normalize(vViewPosition); float rr = 1.0 - clamp(dot(normal, vd), 0.0, 1.0);
           outgoingLight += uRim * smoothstep(0.58, 0.66, rr) * (0.35 + diffuseColor.rgb); }
         #include <opaque_fragment>`
      );
    }
    if (gloss) {
      // hard cel specular spot + soft sheen band: the glossy "orb" look
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <opaque_fragment>',
        `{ vec3 hd = normalize(vec3(-0.38, 0.62, 0.69)); float sd = dot(normal, hd);
           outgoingLight += vec3(1.0) * smoothstep(0.952, 0.962, sd) * 0.85;
           outgoingLight += diffuseColor.rgb * smoothstep(0.62, 0.68, sd) * 0.16;
           float lo = dot(normal, normalize(vec3(0.3, -0.75, 0.6)));
           outgoingLight += diffuseColor.rgb * smoothstep(0.8, 0.86, lo) * 0.12; }
         #include <opaque_fragment>`
      );
    }
    if (vert) vert(sh);
    if (frag) frag(sh);
    if (noMask) {
      sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = 0.0;');
    }
  };
  mat.customProgramCacheKey = () => `toon|${rim ? 1 : 0}|${noMask ? 1 : 0}|${gloss ? 1 : 0}|${extraKey}`;
  return mat;
}

const cache = new Map();

/**
 * toon(color, opts)
 * opts: emissive, ei (emissive intensity), opacity, flat, noMask, side, rim, vc (vertexColors)
 */
export function toon(color, o = {}) {
  const key = `${color}|${o.emissive ?? ''}|${o.ei ?? ''}|${o.opacity ?? 1}|${o.flat ? 1 : 0}|${o.noMask ? 1 : 0}|${o.side ?? 0}|${o.rim === false ? 0 : 1}|${o.vc ? 1 : 0}|${o.soft ? 1 : 0}|${o.depthWrite ?? ''}|${o.gloss ? 1 : 0}`;
  let m = cache.get(key);
  if (m) return m;
  m = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: o.soft ? GRADIENT_SOFT : GRADIENT,
  });
  if (o.emissive !== undefined) {
    m.emissive = new THREE.Color(o.emissive);
    m.emissiveIntensity = o.ei ?? 1;
  }
  if (o.opacity !== undefined && o.opacity < 1) {
    m.transparent = true;
    m.opacity = o.opacity;
    m.depthWrite = o.depthWrite ?? false;
  }
  if (o.flat) m.flatShading = true;
  if (o.side) m.side = o.side;
  if (o.vc) m.vertexColors = true;
  patchToon(m, { rim: o.rim !== false, noMask: !!o.noMask, gloss: !!o.gloss });
  m.userData.toonBase = { color, o };
  cache.set(key, m);
  return m;
}

const glowCache = new Map();
// Unlit HDR colour that feeds the bloom pass.
export function glow(color, intensity = 2.5, o = {}) {
  const key = `${color}|${intensity}|${o.opacity ?? 1}|${o.additive ? 1 : 0}|${o.vc ? 1 : 0}`;
  let m = glowCache.get(key);
  if (m) return m;
  const c = new THREE.Color(color).multiplyScalar(intensity);
  m = new THREE.MeshBasicMaterial({ color: c, fog: o.fog ?? true });
  if (o.opacity !== undefined && o.opacity < 1) {
    m.transparent = true;
    m.opacity = o.opacity;
    m.depthWrite = false;
  }
  if (o.additive) {
    m.transparent = true;
    m.blending = THREE.AdditiveBlending;
    m.depthWrite = false;
  }
  if (o.vc) m.vertexColors = true;
  m.userData.glowBase = { color, intensity, o };
  glowCache.set(key, m);
  return m;
}

// Non-cached additive material (for pooled effects that fade individually).
export function fxMaterial(color, intensity = 2, additive = true) {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color).multiplyScalar(intensity),
    transparent: true,
    opacity: 1,
    depthWrite: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    side: THREE.DoubleSide,
  });
}

// Transparent "ghost" material for placement previews / remote player indicators.
export function ghostMaterial(color, opacity = 0.45) {
  return new THREE.MeshBasicMaterial({
    color: new THREE.Color(color),
    transparent: true,
    opacity,
    depthWrite: false,
  });
}
