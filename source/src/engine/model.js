// Shared primitive geometry + a tiny builder DSL for composing "floaty" geometric models,
// and a procedural animator that drives bob / spin / swing / walk / orbit / pulse tracks.
import * as THREE from 'three';
import { toon, glow } from './materials.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const D = Math.PI / 180;

function wedgeGeo() {
  const s = new THREE.Shape();
  s.moveTo(-0.5, -0.5);
  s.lineTo(0.5, -0.5);
  s.lineTo(-0.5, 0.5);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  return g;
}

function starGeo(points = 5, inner = 0.22, outer = 0.5, depth = 0.18) {
  const s = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 ? inner : outer;
    const a = (i / (points * 2)) * Math.PI * 2 + Math.PI / 2;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
}

function bladeGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.lineTo(0.18, 0.1);
  s.lineTo(0, 0.5);
  s.lineTo(-0.18, 0.1);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: false });
  g.translate(0, 0, -0.03);
  return g;
}

function gearGeo(teeth = 10) {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = i % 4 < 2 ? 0.5 : 0.4;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.16, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.16, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -0.08);
  return g;
}

// Jellyfish / bell dome (lathe), open at the bottom.
function bellGeo() {
  const pts = [];
  const prof = [[0, 0.5], [0.16, 0.49], [0.3, 0.44], [0.41, 0.34], [0.48, 0.2], [0.51, 0.05], [0.5, -0.04], [0.46, -0.08], [0.42, -0.05]];
  for (const [x, y] of prof) pts.push(new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 24);
}

// Leaf / feather: flat pointed oval.
function leafGeo() {
  const s = new THREE.Shape();
  s.moveTo(0, -0.5);
  s.quadraticCurveTo(0.32, -0.1, 0, 0.5);
  s.quadraticCurveTo(-0.32, -0.1, 0, -0.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false, curveSegments: 6 });
  g.translate(0, 0, -0.025);
  return g;
}

// Six-armed snowflake.
function flakeGeo() {
  const s = new THREE.Shape();
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 ? 0.16 : 0.5;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false });
  g.translate(0, 0, -0.04);
  return g;
}

const pyr = new THREE.ConeGeometry(0.5, 1, 4);
pyr.rotateY(Math.PI / 4);
const hemi = new THREE.SphereGeometry(0.5, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2);
const flatRing = new THREE.RingGeometry(0.42, 0.5, 40);
flatRing.rotateX(-Math.PI / 2);
const ringThin = new THREE.RingGeometry(0.488, 0.5, 96);
ringThin.rotateX(-Math.PI / 2);
const disc = new THREE.CircleGeometry(0.5, 32);
disc.rotateX(-Math.PI / 2);
const plane = new THREE.PlaneGeometry(1, 1);

export const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(0.5, 18, 12),
  ball: new THREE.SphereGeometry(0.5, 10, 8),
  ico: new THREE.IcosahedronGeometry(0.5, 0),
  ico1: new THREE.IcosahedronGeometry(0.5, 1),
  oct: new THREE.OctahedronGeometry(0.5, 0),
  tet: new THREE.TetrahedronGeometry(0.5, 0),
  dod: new THREE.DodecahedronGeometry(0.5, 0),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 16),
  cyl8: new THREE.CylinderGeometry(0.5, 0.5, 1, 8),
  cone: new THREE.ConeGeometry(0.5, 1, 16),
  cone6: new THREE.ConeGeometry(0.5, 1, 6),
  pyr,
  hex: new THREE.CylinderGeometry(0.5, 0.5, 1, 6),
  tri: new THREE.CylinderGeometry(0.5, 0.5, 1, 3),
  frustum: new THREE.CylinderGeometry(0.32, 0.5, 1, 16),
  frustum4: (() => { const g = new THREE.CylinderGeometry(0.32, 0.5, 1, 4); g.rotateY(Math.PI / 4); return g; })(),
  torus: new THREE.TorusGeometry(0.5, 0.1, 8, 28),
  torusThin: new THREE.TorusGeometry(0.5, 0.04, 6, 36),
  torusFat: new THREE.TorusGeometry(0.5, 0.2, 10, 24),
  capsule: new THREE.CapsuleGeometry(0.5, 1, 4, 12),
  hemi,
  wedge: wedgeGeo(),
  star: starGeo(),
  star4: starGeo(4, 0.16, 0.5, 0.14),
  blade: bladeGeo(),
  gear: gearGeo(10),
  gear6: gearGeo(6),
  bell: bellGeo(),
  leaf: leafGeo(),
  flake: flakeGeo(),
  arc: new THREE.TorusGeometry(0.5, 0.08, 6, 18, Math.PI),
  orb: new THREE.SphereGeometry(0.5, 22, 16),
  orbLo: new THREE.SphereGeometry(0.5, 14, 10),
  ring: flatRing,
  ringThin,
  disc,
  plane,
};

/**
 * Builder: b.p(type, color, pos, scale, rot, opts) -> mesh
 *   color: hex number | material
 *   opts.glow: intensity => unlit HDR material
 *   opts.parent: group to attach to
 */
export class Builder {
  constructor(root, { shadow = true, defaultMat } = {}) {
    this.root = root;
    this.shadow = shadow;
    this.anims = root.userData.anims || (root.userData.anims = []);
    this.defaultMat = defaultMat;
  }

  mat(color, o = {}) {
    if (color && color.isMaterial) return color;
    if (o.glow) return glow(color, o.glow, o);
    return toon(color, o);
  }

  p(type, color, pos = [0, 0, 0], scale = 1, rot, o = {}) {
    const geo = typeof type === 'string' ? G[type] : type;
    const m = new THREE.Mesh(geo, this.mat(color, o));
    m.position.set(pos[0], pos[1], pos[2]);
    if (typeof scale === 'number') m.scale.setScalar(scale);
    else m.scale.set(scale[0], scale[1], scale[2]);
    if (rot) m.rotation.set(rot[0] * D, rot[1] * D, rot[2] * D);
    m.castShadow = o.shadow ?? (this.shadow && !o.glow);
    m.receiveShadow = false;
    (o.parent || this.root).add(m);
    return m;
  }

  g(pos = [0, 0, 0], rot, parent) {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);
    if (rot) g.rotation.set(rot[0] * D, rot[1] * D, rot[2] * D);
    (parent || this.root).add(g);
    return g;
  }

  // Register an animation track.
  a(obj, type, params = {}) {
    this.anims.push({
      obj,
      type,
      ax: params.ax || 'y',
      amp: params.amp ?? 0.1,
      sp: params.sp ?? 2,
      ph: params.ph ?? Math.random() * 6.28,
      r: params.r ?? 1,
      base: obj.position.clone(),
      rot: obj.rotation.clone(),
      scl: obj.scale.clone(),
      when: params.when, // optional state gate e.g. 'fire'
      prop: params.prop,
      idle: params.idle,
      dur: params.dur,
      turns: params.turns,
      seed: Math.floor(Math.random() * 1000),
    });
    return obj;
  }
}

const _v = new THREE.Vector3();
const hash1 = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};
const smooth = (x) => x * x * (3 - 2 * x);

/**
 * Runs every animation track of a model. ctx: { t, walk, spd (speed factor), fire (0..1 recoil) }
 */
export function animate(root, ctx) {
  const list = root.userData.anims;
  if (!list) return;
  const t = ctx.t;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    const o = a.obj;
    switch (a.type) {
      case 'bob':
        o.position.y = a.base.y + Math.sin(t * a.sp + a.ph) * a.amp;
        break;
      case 'float':
        o.position.set(
          a.base.x + Math.sin(t * a.sp * 0.7 + a.ph) * a.amp * 0.6,
          a.base.y + Math.sin(t * a.sp + a.ph * 1.3) * a.amp,
          a.base.z + Math.cos(t * a.sp * 0.8 + a.ph) * a.amp * 0.6
        );
        break;
      case 'spin':
        o.rotation[a.ax] = a.rot[a.ax] + t * a.sp;
        break;
      case 'swing':
        o.rotation[a.ax] = a.rot[a.ax] + Math.sin(t * a.sp + a.ph) * a.amp;
        break;
      case 'walk':
        o.rotation[a.ax] = a.rot[a.ax] + Math.sin((ctx.walk || 0) + a.ph) * a.amp;
        break;
      case 'walkBob':
        o.position.y = a.base.y + Math.abs(Math.sin((ctx.walk || 0) + a.ph)) * a.amp;
        break;
      case 'walkSlide':
        o.position[a.ax] = a.base[a.ax] + Math.sin((ctx.walk || 0) + a.ph) * a.amp;
        break;
      case 'pulse': {
        const k = 1 + Math.sin(t * a.sp + a.ph) * a.amp;
        o.scale.set(a.scl.x * k, a.scl.y * k, a.scl.z * k);
        break;
      }
      case 'orbit': {
        const ang = t * a.sp + a.ph;
        o.position.set(a.base.x + Math.cos(ang) * a.r, a.base.y + Math.sin(t * a.sp * 1.7 + a.ph) * a.amp, a.base.z + Math.sin(ang) * a.r);
        o.rotation.y = -ang;
        break;
      }
      case 'recoil': {
        const f = ctx.fire || 0;
        _v.set(0, 0, 0);
        _v[a.ax] = -a.amp * f;
        o.position.set(a.base.x + _v.x, a.base.y + _v.y, a.base.z + _v.z);
        break;
      }
      case 'fireSpin':
        o.rotation[a.ax] = a.rot[a.ax] + (ctx.spin || 0) * a.sp;
        break;
      case 'firePulse': {
        const k = 1 + (ctx.fire || 0) * a.amp;
        o.scale.set(a.scl.x * k, a.scl.y * k, a.scl.z * k);
        break;
      }
      case 'fireSwing':
        o.rotation[a.ax] = a.rot[a.ax] + (ctx.fire || 0) * a.amp;
        break;
      case 'flap':
        o.rotation[a.ax] = a.rot[a.ax] + Math.sin(t * a.sp + a.ph) * a.amp;
        break;
      // ---- idle-life tracks (ctx.aim = 0..1 how "engaged" the owner is)
      case 'glance': {
        // holds a random offset, then snaps smoothly to the next one
        const u = t * a.sp + a.ph;
        const seg = Math.floor(u), f = u - seg;
        const k = f < 0.72 ? 0 : smooth((f - 0.72) / 0.28);
        let v = (hash1(seg + a.seed) * (1 - k) + hash1(seg + 1 + a.seed) * k) * a.amp;
        if (a.idle) v *= 1 - (ctx.aim || 0);
        if (a.prop === 'pos') o.position[a.ax] = a.base[a.ax] + v;
        else o.rotation[a.ax] = a.rot[a.ax] + v;
        break;
      }
      case 'blink': {
        const p = (t + a.ph) % a.r;
        const d = 0.15;
        const k = p < d ? 1 - Math.sin((p / d) * Math.PI) * 0.94 : 1;
        o.scale.y = a.scl.y * k;
        break;
      }
      case 'breathe': {
        const k = Math.sin(t * a.sp + a.ph) * a.amp;
        o.scale.set(a.scl.x * (1 - k * 0.5), a.scl.y * (1 + k), a.scl.z * (1 - k * 0.5));
        break;
      }
      case 'idleRot':
        o.rotation[a.ax] = a.rot[a.ax] + (1 - (ctx.aim || 0)) * a.amp;
        break;
      case 'aimRot':
        o.rotation[a.ax] = a.rot[a.ax] + (ctx.aim || 0) * a.amp;
        break;
      case 'fidget': {
        // a short gesture every a.r seconds (skipped while engaged when a.idle)
        const p = (t + a.ph) % a.r;
        const d = a.dur || 0.8;
        let k = p < d ? Math.sin((p / d) * Math.PI) : 0;
        if (a.idle) k *= 1 - (ctx.aim || 0);
        if (a.prop === 'pos') o.position[a.ax] = a.base[a.ax] + k * a.amp;
        else o.rotation[a.ax] = a.rot[a.ax] + k * a.amp;
        break;
      }
      case 'twirl': {
        const p = (t + a.ph) % a.r;
        const d = a.dur || 1;
        let k = p < d ? smooth(p / d) : 0;
        if (a.idle && (ctx.aim || 0) > 0.5) k = 0;
        o.rotation[a.ax] = a.rot[a.ax] + k * Math.PI * 2 * (a.turns || 1);
        break;
      }
      case 'hop': {
        const p = (t + a.ph) % a.r;
        const d = a.dur || 0.5;
        o.position.y = a.base.y + (p < d ? Math.sin((p / d) * Math.PI) * a.amp : 0);
        break;
      }
      case 'wobble':
        o.rotation.x = a.rot.x + Math.sin(t * a.sp + a.ph) * a.amp;
        o.rotation.z = a.rot.z + Math.cos(t * a.sp * 0.83 + a.ph) * a.amp;
        break;
      // ---- enemy tracks: ctx.act (0..1 ability pose), ctx.kind, ctx.hit (flinch), ctx.p2 (phase 2)
      case 'walkBend':
        o.rotation[a.ax] = a.rot[a.ax] + Math.max(0, Math.sin((ctx.walk || 0) + a.ph)) * a.amp;
        break;
      case 'walkLift':
        o.position.y = a.base.y + Math.max(0, Math.sin((ctx.walk || 0) + a.ph)) * a.amp;
        break;
      case 'walkRoll':
        o.rotation[a.ax] = a.rot[a.ax] + (ctx.walk || 0) * a.amp;
        break;
      case 'stride':
        o.rotation[a.ax] = a.rot[a.ax] + Math.sin((ctx.walk || 0) * a.r + a.ph) * a.amp;
        break;
      case 'act': {
        const v = a.when && !a.when.includes(ctx.kind || '-') ? 0 : ctx.act || 0;
        if (a.prop === 'pos') o.position[a.ax] = a.base[a.ax] + v * a.amp;
        else if (a.prop === 'scale') {
          const k = 1 + v * a.amp;
          o.scale.set(a.scl.x * k, a.scl.y * k, a.scl.z * k);
        } else o.rotation[a.ax] = a.rot[a.ax] + v * a.amp;
        break;
      }
      case 'hit':
        o.rotation[a.ax] = a.rot[a.ax] + (ctx.hit || 0) * a.amp;
        break;
      case 'p2':
        o.visible = a.amp > 0 ? !!ctx.p2 : !ctx.p2;
        break;
      // tower charge level 0..1 since the last shot (Nova Cannon etc.)
      case 'charge': {
        const v = ctx.charge ?? 1;
        if (a.prop === 'scale') {
          const f = 1 - a.amp + a.amp * v;
          o.scale.set(a.scl.x * f, a.scl.y * f, a.scl.z * f);
        } else if (a.prop === 'pos') o.position[a.ax] = a.base[a.ax] + v * a.r;
        else o.rotation[a.ax] = a.rot[a.ax] + t * a.sp * (0.25 + v * 1.5);
        break;
      }
      case 'p2spin':
        o.rotation[a.ax] = a.rot[a.ax] + t * a.sp * (ctx.p2 ? a.r : 1);
        break;
      case 'drum': {
        // fast alternating strike (abs sine) for drummers / smiths
        const k = Math.abs(Math.sin(t * a.sp + a.ph));
        o.rotation[a.ax] = a.rot[a.ax] + (1 - k) * a.amp;
        break;
      }
    }
  }
}

// Collects every mesh so effects (debris) can sample a model's colours.
export function modelColors(root) {
  const cols = [];
  root.traverse((o) => {
    if (o.isMesh && o.userData.cols) for (const c of o.userData.cols) cols.push(new THREE.Color(c));
    else if (o.isMesh && o.material && o.material.color && !o.material.transparent) cols.push(o.material.color);
  });
  return cols.length ? cols : [new THREE.Color(0xffffff)];
}

export function disposeModel(root) {
  // Geometries and materials are shared from caches; nothing to dispose besides detaching.
  if (root.parent) root.parent.remove(root);
}

const _inv = new THREE.Matrix4();
const _rel = new THREE.Matrix4();
const _sph = new THREE.Sphere();

// White, vertex-coloured twin of a cached toon/glow material (shared by every model).
function twinOf(mat) {
  const ud = mat.userData;
  if (ud.twin !== undefined) return ud.twin;
  let t = null;
  if (ud.toonBase && !ud.toonBase.o.vc) t = toon(0xffffff, { ...ud.toonBase.o, vc: true });
  else if (ud.glowBase && !ud.glowBase.o.vc) t = glow(0xffffff, 1, { ...ud.glowBase.o, vc: true });
  ud.twin = t;
  return t;
}

/**
 * Bakes every non-animated mesh into as few draw calls as possible: meshes under the same
 * anchor (root, any animated object, or `keep` such as the aiming yaw group) are merged per
 * material kind, with their colours baked into vertex colours. Anchored meshes move with their
 * anchor, so all animation is preserved. Tiny parts also stop casting shadows.
 */
export function mergeStatic(root, keep = [], o = {}) {
  root.updateMatrixWorld(true);
  const dyn = new Set((root.userData.anims || []).map((a) => a.obj));
  for (const k of keep) if (k) dyn.add(k);
  dyn.add(root);
  const buckets = new Map();
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push(o); });
  for (const m of meshes) {
    if (m.castShadow) {
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      _sph.copy(m.geometry.boundingSphere).applyMatrix4(m.matrixWorld);
      if (_sph.radius < 0.24) m.castShadow = false;
    }
    if (dyn.has(m) || m.children.length || m.matrixWorld.determinant() < 0) continue;
    let a = m.parent;
    while (a && !dyn.has(a)) a = a.parent;
    if (!a) continue;
    const twin = twinOf(m.material);
    const key = `${twin ? twin.uuid : m.material.uuid}|${m.castShadow ? 1 : 0}`;
    let byKey = buckets.get(a);
    if (!byKey) buckets.set(a, (byKey = new Map()));
    let e = byKey.get(key);
    if (!e) byKey.set(key, (e = { twin, list: [] }));
    e.list.push(m);
  }
  for (const [anchor, byKey] of buckets) {
    _inv.copy(anchor.matrixWorld).invert();
    for (const { twin, list } of byKey.values()) {
      if (list.length < 2) continue;
      const geos = list.map((m) => {
        const src = m.geometry;
        const n = src.attributes.position.count;
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', src.attributes.position.clone());
        g.setAttribute('normal', src.attributes.normal.clone());
        if (twin) {
          const c = m.material.color;
          const arr = new Float32Array(n * 3);
          for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
          g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
        }
        if (src.index) g.setIndex(src.index.clone());
        else {
          const idx = new Uint32Array(n);
          for (let i = 0; i < n; i++) idx[i] = i;
          g.setIndex(new THREE.BufferAttribute(idx, 1));
        }
        _rel.multiplyMatrices(_inv, m.matrixWorld);
        g.applyMatrix4(_rel);
        return g;
      });
      const merged = mergeGeometries(geos, false);
      geos.forEach((g) => g.dispose());
      if (!merged) continue;
      merged.computeBoundingSphere();
      const mm = new THREE.Mesh(merged, twin || list[0].material);
      mm.castShadow = list[0].castShadow;
      mm.receiveShadow = false;
      mm.userData.ownGeo = !o.shared;
      mm.userData.cols = list.map((m) => m.material.color.getHex());
      anchor.add(mm);
      for (const m of list) m.parent.remove(m);
    }
  }
  return root;
}

// Frees geometry created by mergeStatic (shared primitive geometry is left alone).
export function disposeOwned(root) {
  if (!root) return;
  root.traverse((o) => { if (o.isMesh && o.userData.ownGeo) o.geometry.dispose(); });
}
