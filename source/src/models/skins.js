// Tower skin rendering (1.5.5 overhaul). Applied while a tower model is built, before static parts are merged.
//   Common       full palette remap (every colour moves onto the skin's four tones)
//   Rare         palette remap + shape swap (orbs become gems, crystals, cubes...) + a big parts kit
//   Ultimate     a bigger, exaggerated version of the tower in a new material style, loaded with extra detail
//   Catastrophic a different tower entirely (skins_cata.js)
import * as THREE from 'three';
import { toon, glow } from '../engine/materials.js';
import { G } from '../engine/model.js';
import { PALETTES } from '../data/skins.js';
import { around, ring } from './kit.js';
import { CATA } from './skins_cata.js';
import { ULT2 } from './skins_ult2.js';
import './skins_cata2.js'; // registers the 1.5.7 Catastrophic models into CATA

const GOLD = 0xffcf4a;
const R2D = 180 / Math.PI;
const _c = new THREE.Color(), _h = {}, _h2 = {};

// ---------------------------------------------------------------- material rewriting
function rewrite(root, fn) {
  const memo = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const m = o.material, ud = m.userData;
    if (memo.has(m.uuid)) { o.material = memo.get(m.uuid); return; }
    let out = m;
    if (ud.toonBase) {
      const r = fn(new THREE.Color(ud.toonBase.color), false, ud.toonBase.color);
      if (r && r.glow) out = glow(r.c, r.glow, { opacity: ud.toonBase.o.opacity });
      else if (r !== null && r !== undefined) out = toon(r.c ?? r, { ...ud.toonBase.o, ...(r.o || {}) });
    } else if (ud.glowBase) {
      const r = fn(new THREE.Color(ud.glowBase.color), true, ud.glowBase.color);
      if (r !== null && r !== undefined) out = glow(r.c ?? r, r.glow || ud.glowBase.intensity, ud.glowBase.o);
    }
    memo.set(m.uuid, out);
    o.material = out;
  });
}

const baseHex = (m) => (m.userData.toonBase ? m.userData.toonBase.color : m.userData.glowBase ? m.userData.glowBase.color : null);
const keep = (h) => (h.l > 0.88 && h.s < 0.22) || h.l < 0.07; // eye whites, pupils, near-black

// Full palette remap. The tower's most-used colours become the palette's main tone, the rest its accent,
// neutrals go dark/light, glows take the accent. Lightness offsets keep some shading.
function mainColours(root) {
  const count = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const hx = baseHex(o.material);
    if (hx === null || o.material.userData.glowBase) return;
    _c.set(hx).getHSL(_h);
    if (keep(_h) || _h.s < 0.28) return;
    count.set(hx, (count.get(hx) || 0) + 1);
  });
  return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((e) => e[0]);
}

export function recolor(root, paletteId) {
  const P = PALETTES[paletteId];
  if (!P) return;
  const count = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const hx = baseHex(o.material);
    if (hx === null || o.material.userData.glowBase) return;
    _c.set(hx).getHSL(_h);
    if (keep(_h) || _h.s < 0.28) return;
    count.set(hx, (count.get(hx) || 0) + 1);
  });
  const main = [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2).map((e) => e[0]);
  const tone = (hex, l, ref) => {
    _c.set(hex).getHSL(_h2);
    return _c.setHSL(_h2.h, _h2.s, Math.max(0.05, Math.min(0.94, _h2.l + (l - ref) * 0.4))).getHex();
  };
  rewrite(root, (c, isGlow, hx) => {
    c.getHSL(_h);
    if (keep(_h)) return null;
    if (isGlow) return P.accent;
    if (_h.s >= 0.28) return main.includes(hx) ? tone(_h.l < 0.4 ? P.dark : P.mid, _h.l, _h.l < 0.4 ? 0.25 : 0.5) : tone(P.accent, _h.l, 0.5);
    if (_h.l < 0.35) return tone(P.dark, _h.l, 0.2);
    if (_h.l < 0.68) return tone(P.mid, _h.l, 0.5);
    return tone(P.light, _h.l, 0.8);
  });
}

// Ultimate material styles.
export function restyle(root, style) {
  const main = mainColours(root);
  const S = {
    // neon: a dark glossy body; secondary colours and lights become glowing neon trims
    neon: (c, isGlow, hx) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow || (_h.s > 0.3 && !main.includes(hx))) return { c: _c.setHSL(_h.h, 1, 0.55).getHex(), glow: 2.0 };
      if (main.includes(hx)) return { c: _c.setHSL(_h.h, 0.55, 0.16).getHex(), o: { gloss: true } };
      return _h.l < 0.3 ? 0x0a0a12 : 0x1c1c2c;
    },
    porcelain: (c) => {
      c.getHSL(_h);
      if (_h.l < 0.07) return null;
      if (_h.s > 0.35 && _h.l < 0.75) return { c: 0x2342b0, o: { gloss: true } };
      return { c: _h.l > 0.5 ? 0xfaf7f0 : 0xdcd6cc, o: { gloss: true } };
    },
    crystal: (c, isGlow) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow) return { c: 0xe8f8ff, glow: 2.8 };
      return { c: _c.setHSL(0.53 + _h.h * 0.12, 0.6, 0.6 + _h.l * 0.28).getHex(), o: { gloss: true, emissive: 0x4a9aff, ei: 0.3 } };
    },
    // obsidian: black volcanic glass with a violet sheen; only lights and small bright accents burn
    obsidian: (c, isGlow, hx) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow || (_h.s > 0.55 && _h.l > 0.55 && !main.includes(hx))) return { c: 0xff5a14, glow: 2.4 };
      if (main.includes(hx)) return { c: 0x2a2234, o: { gloss: true } };
      return { c: _h.l > 0.45 ? 0x3a3038 : 0x141018, o: { gloss: true } };
    },
    clockwork: (c, isGlow) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow) return { c: 0xffb347, glow: 2.4 };
      if (_h.s > 0.3) return { c: _h.l > 0.45 ? 0xe0aa44 : 0xa8682a, o: { gloss: true } };
      return { c: _h.l > 0.45 ? 0xa4aab2 : 0x44484f, o: { gloss: true } };
    },
    // gilded (1.5.7): polished gold on white marble, ruby accents, warm glows
    gilded: (c, isGlow, hx) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow) return { c: 0xfff0b0, glow: 2.4 };
      if (main.includes(hx)) return { c: _h.l > 0.42 ? 0xffcf4a : 0xc8962a, o: { gloss: true } };
      if (_h.s > 0.3) return { c: 0xd8344a, o: { gloss: true } };
      return { c: _h.l > 0.4 ? 0xfaf7f0 : 0xd8d0c0, o: { gloss: true } };
    },
    // jade: carved green stone with gold inlay and soft green light
    jade: (c, isGlow, hx) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow) return { c: 0x8fffc0, glow: 2.4 };
      if (main.includes(hx)) return { c: _h.l > 0.4 ? 0x3fbf7f : 0x1f7a4c, o: { gloss: true } };
      if (_h.s > 0.3) return { c: 0xffcf4a, o: { gloss: true } };
      return { c: _h.l > 0.45 ? 0xcfeedd : 0x1c3a2a, o: { gloss: true } };
    },
    // void: violet-black with glowing magenta and ice-blue seams
    void: (c, isGlow, hx) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow || (_h.s > 0.3 && !main.includes(hx) && _h.l > 0.45)) return { c: _h.h > 0.5 && _h.h < 0.75 ? 0x7fd8ff : 0xd070ff, glow: 2.4 };
      if (main.includes(hx)) return { c: 0x2a1648, o: { gloss: true, emissive: 0x3a1a6a, ei: 0.35 } };
      return { c: _h.l > 0.45 ? 0x3a2a5a : 0x0e0a18, o: { gloss: true } };
    },
    // candy: glossy sweets in pink, mint, lemon and sky blue
    candy: (c, isGlow, hx) => {
      c.getHSL(_h);
      if (keep(_h) && _h.l > 0.5) return null;
      if (isGlow) return { c: 0xfff08a, glow: 2.2 };
      if (main.includes(hx)) return { c: _h.l > 0.42 ? 0xff8fc8 : 0xe0508f, o: { gloss: true } };
      if (_h.s > 0.3) return { c: [0x7fe8c0, 0xfff08a, 0x8fd8ff][Math.floor(_h.h * 3) % 3], o: { gloss: true } };
      return { c: _h.l > 0.45 ? 0xfff6fa : 0x8a4a7a, o: { gloss: true } };
    },
  }[style];
  if (S) rewrite(root, S);
}

// Shape swap: every round part becomes another solid (rare kits), which changes the whole silhouette.
const ROUND = new Set([G.sphere, G.ball, G.orb, G.orbLo, G.hemi].filter(Boolean));
export function swapShapes(root, geoName) {
  const g = G[geoName];
  if (!g) return;
  root.traverse((o) => {
    if (o.isMesh && ROUND.has(o.geometry) && o.geometry !== G.hemi) o.geometry = g;
  });
}

// Bounding box of the solid parts only (light beams, glass and smoke would make towers look far taller).
function solidBox(obj) {
  obj.updateMatrixWorld(true);
  const bx = new THREE.Box3(), t = new THREE.Box3();
  obj.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (m && m.transparent && m.opacity < 0.95) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    t.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    bx.union(t);
  });
  return bx.isEmpty() ? new THREE.Box3().setFromObject(obj) : bx;
}

function bounds(root, yaw) {
  root.updateMatrixWorld(true);
  const box = solidBox(root);
  const top = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
  const rad = Math.max(0.7, Math.min(1.9, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2));
  let yawTop = top.clone(), yawMid = top.clone().multiplyScalar(0.6), back = null, headGroup = null, headTop = 0, torsoHalf = null;
  let yawHalf = new THREE.Vector3(rad * 0.5, box.max.y * 0.5, rad * 0.5), yawY = 0, ys = 1;
  if (yaw) {
    yaw.updateMatrixWorld(true);
    yawY = new THREE.Vector3().setFromMatrixPosition(yaw.matrixWorld).y;
    ys = new THREE.Vector3().setFromMatrixScale(yaw.matrixWorld).y || 1;
    const yb = solidBox(yaw);
    if (!yb.isEmpty()) {
      yawTop = yaw.worldToLocal(new THREE.Vector3((yb.min.x + yb.max.x) / 2, yb.max.y, (yb.min.z + yb.max.z) / 2));
      yawMid = yaw.worldToLocal(new THREE.Vector3((yb.min.x + yb.max.x) / 2, (yb.min.y + yb.max.y) / 2, (yb.min.z + yb.max.z) / 2));
      const lo = yaw.worldToLocal(yb.min.clone()), hi = yaw.worldToLocal(yb.max.clone());
      yawHalf = new THREE.Vector3(Math.abs(hi.x - lo.x) / 2, Math.abs(hi.y - lo.y) / 2, Math.abs(hi.z - lo.z) / 2);
    }
    // humanoids: crowns go on the actual head (not on a raised weapon), capes hang from the torso's back
    let head = null, torso = null;
    root.traverse((o) => {
      if (!head && o.userData.skinAnchor === 'headOrb') head = o;
      if (!torso && o.userData.skinAnchor === 'torso') torso = o;
    });
    if (head) { headGroup = head.parent; headTop = head.position.y + 0.5 * head.scale.y + 0.02; }
    if (head) {
      const hb = new THREE.Box3().setFromObject(head);
      if (!hb.isEmpty()) yawTop = yaw.worldToLocal(new THREE.Vector3((hb.min.x + hb.max.x) / 2, hb.max.y + 0.02, (hb.min.z + hb.max.z) / 2));
    }
    if (!head && !yb.isEmpty()) {
      // buildings and turrets: sit on the real surface under the middle, not on the bounding box of a flag or arm
      const solid = [];
      yaw.traverse((o) => { if (o.isMesh && !(o.material && o.material.transparent && o.material.opacity < 0.95)) solid.push(o); });
      const o0 = new THREE.Vector3().setFromMatrixPosition(yaw.matrixWorld);
      const ray = new THREE.Raycaster();
      for (const [x, z] of [[(yb.min.x + yb.max.x) / 2, (yb.min.z + yb.max.z) / 2], [o0.x, o0.z]]) {
        ray.set(new THREE.Vector3(x, yb.max.y + 1, z), new THREE.Vector3(0, -1, 0));
        const hit = ray.intersectObjects(solid, false)[0];
        if (hit) { yawTop = yaw.worldToLocal(hit.point.clone().add(new THREE.Vector3(0, 0.02, 0))); break; }
      }
    }
    if (torso) {
      const tb = new THREE.Box3().setFromObject(torso);
      if (!tb.isEmpty()) {
        yawMid = yaw.worldToLocal(new THREE.Vector3((tb.min.x + tb.max.x) / 2, (tb.min.y + tb.max.y) / 2, (tb.min.z + tb.max.z) / 2));
        back = yaw.worldToLocal(new THREE.Vector3((tb.min.x + tb.max.x) / 2, tb.max.y, tb.min.z));
        const lo = yaw.worldToLocal(tb.min.clone()), hi = yaw.worldToLocal(tb.max.clone());
        torsoHalf = new THREE.Vector3(Math.abs(hi.x - lo.x) / 2, Math.abs(hi.y - lo.y) / 2, Math.abs(hi.z - lo.z) / 2);
      }
    }
  }
  return { box, top, rad, yawTop, yawMid, yawHalf, yawY, ys, back, torsoHalf, h: box.max.y, head: headGroup, headTop };
}

// A group on top of the head when the tower has one (follows its bob and glance), else on top of the aiming part.
function onTop(b, k, yaw, dy = 0, rot = null, dz = 0) {
  if (k.head) return b.g([0, k.headTop + dy, dz], rot, k.head);
  return b.g([k.yawTop.x, k.yawTop.y + dy, k.yawTop.z + dz], rot, yaw);
}

// ---------------------------------------------------------------- Rare kits (big)
const KITS = {
  regal(b, k, yaw, A) {
    if (k.head) {
    const cr = onTop(b, k, yaw, 0.03);
    b.p('cyl', GOLD, [0, 0.08, 0], [1.0, 0.2, 1.0], null, { parent: cr, gloss: true });
    around(7, (a, i) => {
      b.p('cone', GOLD, [Math.cos(a) * 0.48, 0.42, Math.sin(a) * 0.48], [0.18, 0.62, 0.18], null, { parent: cr, gloss: true });
      b.p('oct', i % 2 ? A : 0x6af0ff, [Math.cos(a) * 0.48, 0.78, Math.sin(a) * 0.48], 0.12, null, { parent: cr, glow: 2.2 });
    });
    b.p('oct', A, [0, 0.35, 0.5], 0.2, null, { parent: cr, glow: 2.4 });
    // velvet cape on the aiming part
    if (k.back) {
      const cape = b.g([k.back.x, k.back.y, k.back.z - 0.06], [8, 0, 0], yaw);
      b.a(cape, 'swing', { ax: 'x', amp: 0.08, sp: 1.4 });
      b.p('box', A, [0, -k.h * 0.26, 0], [k.rad * 0.62, k.h * 0.5, 0.05], null, { parent: cape });
      b.p('box', GOLD, [0, -k.h * 0.51, 0.01], [k.rad * 0.64, 0.07, 0.06], null, { parent: cape, gloss: true });
    }
    }
    // banners, trims and finials
    for (const sd of [-1, 1]) {
      const x = sd * (k.rad + 0.35);
      b.p('cyl8', 0x5a3a22, [x, 1.4, -0.35], [0.09, 2.8, 0.09]);
      b.p('oct', GOLD, [x, 2.88, -0.35], 0.18, null, { gloss: true });
      const fl = b.g([x, 2.55, -0.35]);
      b.a(fl, 'swing', { ax: 'y', amp: 0.25, sp: 1.6, ph: sd });
      b.p('box', A, [sd * 0.36, -0.45, 0], [0.7, 1.1, 0.04], null, { parent: fl });
      b.p('box', GOLD, [sd * 0.36, -1.03, 0], [0.7, 0.08, 0.05], null, { parent: fl, gloss: true });
      b.p('star4', GOLD, [sd * 0.36, -0.4, 0.04], 0.2, null, { parent: fl, glow: 1.6 });
    }
    b.p('torusThin', GOLD, [0, 0.12, 0], [k.rad * 2.3, k.rad * 2.3, 3], [90, 0, 0], { gloss: true });
    around(4, (a) => b.p('cone', GOLD, [Math.cos(a) * (k.rad + 0.15), 0.4, Math.sin(a) * (k.rad + 0.15)], [0.16, 0.55, 0.16], null, { gloss: true }), Math.PI / 4);
  },
  arcane(b, k, yaw, A) {
    for (let i = 0; i < 5; i++) {
      const s = b.p('oct', A, [0, k.h * 0.45 + (i % 2) * 0.4, 0], [0.24, 0.48, 0.24], null, { glow: 2.4 });
      b.a(s, 'orbit', { r: k.rad + 0.55, sp: 0.9, ph: i * 1.257, amp: 0.2 });
      b.a(s, 'spin', { sp: 2 });
    }
    for (const [y, r0, sp, tilt] of [[0.4, 0.75, 0.8, 22], [0.75, 1.05, -0.5, -22]]) {
      // floating halos over a head; on buildings and turrets, gyroscope rings around the body
      const r = k.head ? r0 : Math.min(2.1, Math.max(1.3, Math.max(k.yawHalf.x, k.yawHalf.z) * 2.1) + (r0 - 0.75));
      const halo = k.head ? onTop(b, k, yaw, y, [90, 0, 0]) : b.g([k.yawMid.x, k.yawMid.y + (y - 0.55) * 0.6, k.yawMid.z], [90 + tilt, 0, 0], yaw);
      b.a(halo, 'spin', { ax: 'z', sp });
      b.p('torusThin', A, [0, 0, 0], [r, r, 2.4], null, { parent: halo, glow: 2 });
      around(8, (a) => b.p('box', A, [Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 0], [0.06, 0.16, 0.03], [0, 0, a * R2D], { parent: halo, glow: 2.2 }));
    }
    const sig = b.g([0, 0.07, 0]);
    b.a(sig, 'spin', { sp: 0.35 });
    b.p('ring', A, [0, 0, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { parent: sig, glow: 1.5 });
    around(10, (a) => b.p('box', A, [Math.cos(a) * k.rad * 1.15, 0.02, Math.sin(a) * k.rad * 1.15], [0.08, 0.02, 0.32], [0, -a * R2D, 0], { parent: sig, glow: 2 }));
    const bk = b.g([0, k.h * 0.8, 0]);
    b.a(bk, 'orbit', { r: k.rad + 0.25, sp: -0.5, amp: 0.15 });
    b.p('box', 0x4a1a6a, [0, 0, 0], [0.55, 0.1, 0.42], null, { parent: bk });
    b.p('box', 0xf4efe2, [0.03, 0.01, 0], [0.5, 0.08, 0.38], null, { parent: bk });
    around(3, (a) => b.p('oct', A, [Math.cos(a) * (k.rad + 0.25), 0.5, Math.sin(a) * (k.rad + 0.25)], [0.3, 0.95, 0.3], null, { gloss: true }), 0.3);
  },
  tech(b, k, yaw, A) {
    const mh = Math.min(3.4, Math.max(1.6, k.h * 0.95));
    const m = b.g([-k.rad * 0.58, 0, -k.rad * 0.58]);
    b.p('cyl8', 0x3a3d44, [0, mh / 2, 0], [0.1, mh, 0.1], null, { parent: m });
    b.p('cyl', 0x4a4e56, [0, 0.12, 0], [0.32, 0.24, 0.32], null, { parent: m, gloss: true });
    for (let i = 1; i <= 2; i++) b.p('torusThin', A, [0, mh * i / 3, 0], [0.2, 0.2, 2], [90, 0, 0], { parent: m, glow: 2 });
    const dish = b.g([0, mh + 0.05, 0], null, m);
    b.a(dish, 'spin', { sp: 1.4 });
    b.p('hemi', 0xd8dde4, [0, 0, 0.1], [0.95, 0.3, 0.95], [-70, 0, 0], { parent: dish, gloss: true });
    b.p('cyl8', 0x3a3d44, [0, 0, 0.25], [0.04, 0.5, 0.04], [70, 0, 0], { parent: dish });
    b.p('sphere', A, [0, 0.12, 0.45], 0.1, null, { parent: dish, glow: 2.6 });
    const blink = b.p('sphere', 0xff3a2a, [0, mh + 0.1, 0], 0.08, null, { parent: m, glow: 3 });
    b.a(blink, 'pulse', { amp: 0.6, sp: 5 });
    // armour panels and a holo-screen
    around(6, (a) => b.p('box', 0x4a4e56, [Math.cos(a) * (k.rad + 0.08), 0.45, Math.sin(a) * (k.rad + 0.08)], [0.55, 0.7, 0.08], [0, -a * R2D + 90, 0], { gloss: true }));
    around(6, (a) => b.p('box', A, [Math.cos(a) * (k.rad + 0.13), 0.45, Math.sin(a) * (k.rad + 0.13)], [0.4, 0.06, 0.02], [0, -a * R2D + 90, 0], { glow: 2 }));
    const scr = b.g([k.yawMid.x + Math.min(0.75, k.rad * 0.55), k.yawMid.y + 0.15, k.yawMid.z + 0.2], [0, -30, 0], yaw);
    b.p('box', 0x3a3d44, [-0.3, -0.05, -0.05], [0.4, 0.05, 0.05], null, { parent: scr });
    b.p('box', A, [0, 0, 0], [0.7, 0.45, 0.02], null, { parent: scr, glow: 1.2, opacity: 0.6 });
    around(3, (a, i) => b.p('box', 0xffffff, [-0.2 + i * 0.2, (i - 1) * 0.08, 0.02], [0.12, 0.03, 0.01], null, { parent: scr, glow: 2 }));
    b.p('torusThin', A, [0, 0.16, 0], [k.rad * 2.4, k.rad * 2.4, 3], [90, 0, 0], { glow: 2 });
    for (let i = 0; i < 2; i++) {
      const dr = b.g([0, k.h * 0.75 + i * 0.4, 0]);
      b.a(dr, 'orbit', { r: k.rad + 0.6, sp: 1.2 + i * 0.4, ph: i * 3.1, amp: 0.2 });
      b.p('box', 0x3a3d44, [0, 0, 0], [0.32, 0.14, 0.32], null, { parent: dr, gloss: true });
      for (const sd of [-1, 1]) b.p('torusThin', A, [sd * 0.24, 0.08, 0], [0.24, 0.24, 2], [90, 0, 0], { parent: dr, glow: 2 });
      b.p('sphere', A, [0, -0.08, 0.17], 0.06, null, { parent: dr, glow: 3 });
    }
  },
  nature(b, k, yaw, A) {
    // spiralling vines up the tower
    for (let i = 0; i < 16; i++) {
      const a = i * 0.8, y = 0.2 + (i / 16) * k.h * 0.85, r = k.rad * (1 - i / 40);
      b.p('leaf', i % 3 ? 0x3a8a2e : 0x5ab83f, [Math.cos(a) * r, y, Math.sin(a) * r], [0.3, 0.5, 1], [-50, -a * R2D + 90, 0]);
    }
    const cr = onTop(b, k, yaw, 0.02);
    around(8, (a, i) => {
      b.p('sphere', i % 2 ? 0xff8fb8 : 0xffe066, [Math.cos(a) * 0.42, 0.1, Math.sin(a) * 0.42], 0.17, null, { parent: cr });
      b.p('leaf', 0x5ab83f, [Math.cos(a + 0.4) * 0.45, 0.04, Math.sin(a + 0.4) * 0.45], [0.18, 0.36, 1], [-80, -a * R2D, 0], { parent: cr });
    });
    b.p('sphere', A, [0, 0.35, 0], 0.16, null, { parent: cr, glow: 1.4 });
    // mushrooms and a moss ring at the base
    around(5, (a, i) => {
      const x = Math.cos(a) * (k.rad + 0.3), z = Math.sin(a) * (k.rad + 0.3);
      b.p('cyl8', 0xf4efe2, [x, 0.2, z], [0.12, 0.4, 0.12]);
      b.p('hemi', i % 2 ? 0xd8344a : 0xff8a3a, [x, 0.4, z], [0.42, 0.25, 0.42], null, { gloss: true });
    }, 0.4);
    b.p('torusFat', 0x4fa83a, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 2], [90, 0, 0]);
    for (let i = 0; i < 4; i++) {
      const f = b.p('sphere', 0xfff08a, [0, k.h * 0.4 + i * 0.35, 0], 0.08, null, { glow: 3 });
      b.a(f, 'orbit', { r: k.rad + 0.3 + i * 0.2, sp: 0.8 + i * 0.3, ph: i * 1.6, amp: 0.35 });
    }
  },
  infernal(b, k, yaw, A) {
    const cr = onTop(b, k, yaw, -0.12);
    for (const sd of [-1, 1]) {
      b.p('cone', 0x1a1010, [sd * 0.35, 0.3, 0], [0.22, 0.8, 0.22], [0, 0, sd * -35], { parent: cr, gloss: true });
      b.p('cone', 0x1a1010, [sd * 0.62, 0.72, 0], [0.14, 0.5, 0.14], [0, 0, sd * -75], { parent: cr, gloss: true });
      b.p('sphere', 0xff4a1a, [sd * 0.75, 0.82, 0], 0.07, null, { parent: cr, glow: 3 });
    }
    const flame = b.g([0, 0.2, 0], null, cr);
    b.a(flame, 'pulse', { amp: 0.25, sp: 7 });
    around(5, (a) => b.p('cone', 0xff7a1a, [Math.cos(a) * 0.25, 0.3, Math.sin(a) * 0.25], [0.16, 0.6, 0.16], null, { parent: flame, glow: 2.6 }));
    for (let i = 0; i < 4; i++) {
      const e = b.p('ico1', 0xff6a1a, [0, k.h * 0.4 + i * 0.25, 0], 0.18, null, { glow: 2.8 });
      b.a(e, 'orbit', { r: k.rad + 0.45, sp: 1.6, ph: i * 1.57, amp: 0.3 });
    }
    around(10, (a) => b.p('cone', 0x1a1010, [Math.cos(a) * (k.rad + 0.2), 0.3, Math.sin(a) * (k.rad + 0.2)], [0.18, 0.62, 0.18], [Math.sin(a) * 15, 0, -Math.cos(a) * 15], { gloss: true }));
    b.p('ring', 0xff4a1a, [0, 0.06, 0], [k.rad * 2.6, 1, k.rad * 2.6], null, { glow: 2 });
  },
  frost(b, k, yaw, A) {
    const cr = onTop(b, k, yaw, 0);
    around(9, (a, i) => b.p('oct', 0xcff6ff, [Math.cos(a) * 0.38, 0.25 + (i % 3) * 0.12, Math.sin(a) * 0.38], [0.12, 0.6 + (i % 3) * 0.22, 0.12], [Math.sin(a) * 18, 0, -Math.cos(a) * 18], { parent: cr, glow: 1.4 }));
    for (let i = 0; i < 3; i++) {
      const sf = b.p('star', 0xe8fbff, [0, k.h * 0.55 + i * 0.3, 0], 0.32, null, { glow: 2.2 });
      b.a(sf, 'orbit', { r: k.rad + 0.5, sp: 0.8, ph: i * 2.09, amp: 0.25 });
      b.a(sf, 'spin', { ax: 'y', sp: 2 });
    }
    around(12, (a, i) => b.p('oct', i % 2 ? 0xbff0ff : 0xe8fbff, [Math.cos(a) * (k.rad + 0.25), 0.35 + (i % 2) * 0.2, Math.sin(a) * (k.rad + 0.25)], [0.18, 0.7 + (i % 2) * 0.4, 0.18], [Math.sin(a) * 12, 0, -Math.cos(a) * 12], { gloss: true }));
    b.p('ring', 0xe8fbff, [0, 0.06, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.4 });
    // icicles hanging under the top
    around(6, (a) => b.p('cone', 0xdff8ff, [Math.cos(a) * 0.32, -0.25, Math.sin(a) * 0.32], [0.08, 0.4, 0.08], [180, 0, 0], { parent: cr, glow: 1.2 }));
  },
  celestial(b, k, yaw, A) {
    for (let i = 0; i < 2; i++) {
      const moon = b.p('sphere', i ? 0xffe8b0 : 0xf4f0e2, [0, k.h * 0.75 + i * 0.4, 0], 0.32 - i * 0.08, null, { gloss: true });
      b.a(moon, 'orbit', { r: k.rad + 0.7 + i * 0.3, sp: 0.5 + i * 0.3, ph: i * 3, amp: 0.15 });
    }
    for (let i = 0; i < 6; i++) {
      const st = b.p('star4', 0xfff2b0, [0, k.h * 0.45 + (i % 3) * 0.35, 0], 0.2, null, { glow: 3 });
      b.a(st, 'orbit', { r: k.rad + 0.25 + (i % 3) * 0.2, sp: -0.9 - i * 0.12, ph: i * 1.05, amp: 0.2 });
    }
    const halo = k.head ? onTop(b, k, yaw, 0.3, null, -0.25)
      : b.g([k.yawMid.x, k.yawTop.y - 0.1, k.yawMid.z - k.yawHalf.z - 0.12], null, yaw);
    b.a(halo, 'spin', { ax: 'z', sp: 0.5 });
    b.p('torusThin', 0xfff2b0, [0, 0, 0], [1.1, 1.1, 2.4], null, { parent: halo, glow: 2.2 });
    around(12, (a) => b.p('box', 0xfff2b0, [Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0], [0.05, 0.22, 0.03], [0, 0, a * R2D + 90], { parent: halo, glow: 2.4 }));
    for (const sd of [-1, 1]) {
      const wb = k.back ? [k.back.x, k.back.y - 0.15, k.back.z] : [k.yawMid.x, k.yawMid.y + k.yawHalf.y * 0.3, k.yawMid.z - k.yawHalf.z * 0.8];
      const w = b.g([wb[0] + sd * 0.12, wb[1], wb[2] - 0.05], null, yaw);
      b.a(w, 'flap', { ax: 'z', amp: 0.12, sp: 1.4, ph: sd > 0 ? 0 : 3.14 });
      for (let i = 0; i < 4; i++) b.p('leaf', 0xfff6d8, [sd * (0.45 + i * 0.12), 0.25 - i * 0.18, -i * 0.04], [0.3, 0.9 - i * 0.14, 1.2], [0, 0, sd * (-60 + i * 22)], { parent: w, glow: 1.6 });
    }
    const sig = b.g([0, 0.07, 0]);
    b.a(sig, 'spin', { sp: -0.25 });
    around(8, (a) => b.p('star4', 0xfff2b0, [Math.cos(a) * k.rad * 1.3, 0.02, Math.sin(a) * k.rad * 1.3], 0.16, [90, 0, 0], { parent: sig, glow: 2.4 }));
  },
  steam(b, k, yaw, A) {
    for (const sd of [-1, 1]) {
      const x = sd * k.rad * 0.6, z = -k.rad * 0.65;
      b.p('cyl', 0xa86a2a, [x, k.h * 0.65, z], [0.32, k.h * 1.1, 0.32], null, { gloss: true });
      for (let i = 0; i < 3; i++) b.p('torusThin', 0x44484f, [x, k.h * (0.3 + i * 0.3), z], [0.36, 0.36, 3], [90, 0, 0]);
      b.p('cyl', 0x44484f, [x, k.h * 1.22, z], [0.42, 0.12, 0.42]);
      for (let i = 0; i < 3; i++) {
        const p = b.p('sphere', 0xf2f2ee, [x, k.h * 1.35 + i * 0.35, z], 0.22 + i * 0.08, null, { opacity: 0.5 - i * 0.1, soft: true });
        b.a(p, 'float', { amp: 0.18, sp: 1.6, ph: sd + i });
      }
    }
    for (const sd of [-1, 1]) {
      const g = b.g([sd * (k.rad + 0.08), Math.max(0.7, k.h * 0.45), 0], [0, 90, 0]);
      b.a(g, 'spin', { ax: 'z', sp: sd * 1.2 });
      b.p('gear', 0xe0aa44, [0, 0, 0], [1.2, 1.2, 0.22], null, { parent: g, gloss: true });
      b.p('cyl', 0x44484f, [0, 0, 0], [0.25, 0.3, 0.25], [90, 0, 0], { parent: g });
    }
    const gauge = b.g([0, k.h * 0.55, k.rad * 0.75]);
    b.p('cyl', 0xe0aa44, [0, 0, 0], [0.4, 0.08, 0.4], [90, 0, 0], { parent: gauge, gloss: true });
    b.p('cyl', 0xf4efe2, [0, 0, 0.045], [0.32, 0.02, 0.32], [90, 0, 0], { parent: gauge });
    const nd = b.g([0, 0, 0.06], null, gauge);
    b.a(nd, 'swing', { ax: 'z', amp: 0.8, sp: 2 });
    b.p('box', 0xd8344a, [0, 0.08, 0], [0.03, 0.16, 0.01], null, { parent: nd });
    b.p('torusThin', 0xe0aa44, [0, 0.12, 0], [k.rad * 2.3, k.rad * 2.3, 3], [90, 0, 0], { gloss: true });
    around(8, (a) => b.p('cyl8', 0x44484f, [Math.cos(a) * (k.rad + 0.05), 0.15, Math.sin(a) * (k.rad + 0.05)], [0.12, 0.1, 0.12]));
  },
};
const KIT_SWAP = { regal: 'oct', arcane: 'ico1', tech: 'box', nature: 'dod', infernal: 'tet', frost: 'ico', celestial: 'ico1', steam: 'cyl' };
const KIT_ACCENT = { regal: 0xd8344a, arcane: 0xb98cff, tech: 0x2fe0ff, nature: 0x8fe86a, infernal: 0xff6a1a, frost: 0xbff0ff, celestial: 0xfff2b0, steam: 0xffb347 };

// ---------------------------------------------------------------- Ultimate: exaggerated, heavily detailed remakes
const muz = (refs, i = 0) => {
  const m = refs.muzzles && refs.muzzles[i % refs.muzzles.length];
  return m ? { par: m.parent, p: m.position } : null;
};
// An oversized barrel shroud reaching back from a muzzle along its local -z (gun axis).
function shroud(b, m, len, rad, col, o = {}) {
  if (!m) return;
  const { par, p } = m;
  b.p('cyl', col, [p.x, p.y, p.z - len / 2], [rad, len, rad], [90, 0, 0], { parent: par, gloss: true, ...o });
}
// Grows the aiming part. Towers that don't aim hand back an empty group, which is left alone so parts placed
// in root space stay where they belong.
const exaggerate = (refs, s) => {
  if (!refs.yaw || !refs.yaw.scale) return;
  let solid = false;
  refs.yaw.traverse((o) => { if (o.isMesh) solid = true; });
  if (solid) refs.yaw.scale.multiplyScalar(s);
};

const ULT = {
  pellet(b, k, refs) {
    // Neon Trooper: twin gatling drums, rocket pods, a visor crest and a hover rig
    const Y = refs.yaw;
    for (let i = 0; i < Math.max(1, refs.muzzles.length); i++) {
      const m = muz(refs, i);
      shroud(b, m, 1.0, 0.36, 0x181826);
      if (m) {
        const sp = b.g([m.p.x, m.p.y, m.p.z - 0.4], null, m.par);
        b.a(sp, 'fireSpin', { ax: 'z', sp: 1 });
        around(6, (a) => b.p('cyl8', 0x2af6ff, [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.1], [0.05, 1.0, 0.05], [90, 0, 0], { parent: sp, glow: 2.2 }));
        b.p('torusThin', 0xff3af2, [m.p.x, m.p.y, m.p.z - 0.05], [0.5, 0.5, 3], null, { parent: m.par, glow: 2.6 });
        b.p('cyl', 0x181826, [m.p.x, m.p.y - 0.3, m.p.z - 0.7], [0.5, 0.35, 0.5], [0, 0, 90], { parent: m.par, gloss: true });
      }
    }
    for (const sd of [-1, 1]) {
      // shoulder-mounted on the torso (or beside the turret body)
      const pod = k.torsoHalf
        ? b.g([k.yawMid.x + sd * (k.torsoHalf.x + 0.22), k.yawMid.y + k.torsoHalf.y * 0.75, k.yawMid.z - 0.05], null, Y)
        : b.g([k.yawMid.x + sd * (k.yawHalf.x * 0.6 + 0.25), k.yawMid.y + 0.2, k.yawMid.z - 0.1], null, Y);
      b.p('box', 0x181826, [0, 0, 0], [0.5, 0.42, 0.7], null, { parent: pod, gloss: true });
      for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) b.p('cyl8', 0xff3af2, [(c - 0.5) * 0.22, (r - 0.5) * 0.2, 0.36], [0.08, 0.04, 0.08], [90, 0, 0], { parent: pod, glow: 2.6 });
    }
    const crest = onTop(b, k, Y, 0);
    b.p('box', 0x2af6ff, [0, 0.2, 0], [0.08, 0.5, 0.9], null, { parent: crest, glow: 2.4 });
    b.p('torusThin', 0x2af6ff, [0, -0.2, 0], [1.1, 1.1, 3], [90, 0, 0], { parent: crest, glow: 2.2 });
    const back = k.back ? b.g([k.back.x, k.back.y - 0.4, k.back.z - 0.17], null, Y) : b.g([0, k.yawTop.y * 0.6, -k.rad * 0.5], null, Y);
    b.p('box', 0x181826, [0, 0, 0], [0.8, 0.9, 0.35], null, { parent: back, gloss: true });
    for (const sd of [-1, 1]) {
      b.p('cyl8', 0x2af6ff, [sd * 0.25, 0.65, 0], [0.06, 0.6, 0.06], null, { parent: back, glow: 2.2 });
      const f = b.p('cone', 0xff3af2, [sd * 0.25, -0.65, 0], [0.18, 0.5, 0.18], [180, 0, 0], { parent: back, glow: 2.6 });
      b.a(f, 'pulse', { amp: 0.3, sp: 8, ph: sd });
    }
    const hv = b.g([0, 0.12, 0]);
    b.a(hv, 'spin', { sp: 1.5 });
    ring(b, 0x2af6ff, [0, 0, 0], k.rad + 0.2, hv, { thin: true, th: 3, glow: 2.6, rot: [90, 0, 0] });
    around(6, (a) => b.p('box', 0xff3af2, [Math.cos(a) * (k.rad + 0.2), 0.05, Math.sin(a) * (k.rad + 0.2)], [0.3, 0.06, 0.06], [0, -a * R2D, 0], { parent: hv, glow: 2.4 }));
  },
  cannon(b, k, refs) {
    // Obsidian Battery: a colossal obsidian barrel with magma vents, spiked collar, magma heart and lava moat
    const m = muz(refs);
    shroud(b, m, 1.6, 0.85, 0x141018);
    if (m) {
      for (let i = 0; i < 4; i++) b.p('torusThin', 0xff5a14, [m.p.x, m.p.y, m.p.z - 0.2 - i * 0.38], [0.92, 0.92, 4], null, { parent: m.par, glow: 2.4 });
      around(6, (a) => b.p('cone', 0x141018, [m.p.x + Math.cos(a) * 0.5, m.p.y + Math.sin(a) * 0.5, m.p.z - 0.05], [0.12, 0.4, 0.12], [90, 0, 0], { parent: m.par, gloss: true }));
    }
    const Y = refs.yaw;
    around(8, (a) => b.p('cone', 0x141018, [Math.cos(a) * k.rad * 0.8, k.yawMid.y, Math.sin(a) * k.rad * 0.8], [0.26, 0.9, 0.26], [Math.sin(a) * 60, 0, -Math.cos(a) * 60], { parent: Y, gloss: true }));
    const heart = b.p('ico1', 0xff5a14, [0, k.yawTop.y + 0.2, -k.rad * 0.4], 0.45, null, { parent: Y, glow: 2.6 });
    b.a(heart, 'pulse', { amp: 0.15, sp: 3 });
    b.p('ico1', 0x141018, [0, k.yawTop.y + 0.2, -k.rad * 0.4], 0.62, null, { parent: Y, opacity: 0.55, flat: true });
    for (let i = 0; i < 4; i++) {
      const s = b.p('sphere', 0x3a3038, [0, k.yawTop.y + 0.8 + i * 0.4, -k.rad * 0.4], 0.25 + i * 0.1, null, { parent: Y, opacity: 0.55, soft: true });
      b.a(s, 'float', { amp: 0.2, sp: 1.2, ph: i });
    }
    b.p('ring', 0xff5a14, [0, 0.06, 0], [k.rad * 2.9, 1, k.rad * 2.9], null, { glow: 2.2 });
    around(10, (a) => b.p('oct', 0x141018, [Math.cos(a) * (k.rad + 0.35), 0.4, Math.sin(a) * (k.rad + 0.35)], [0.3, 0.9, 0.3], [Math.sin(a) * 10, 0, 0], { gloss: true }));
  },
  frost(b, k, refs) {
    // Crystal Wisp: a radiant crown, crystal wings, a chandelier and ice pillars
    const Y = refs.yaw;
    const cr = b.g([k.yawTop.x, k.yawTop.y + 0.1, k.yawTop.z], null, Y);
    around(12, (a, i) => b.p('oct', 0xe8f8ff, [Math.cos(a) * 0.5, 0.3, Math.sin(a) * 0.5], [0.12, 0.8 + (i % 2) * 0.4, 0.12], [Math.sin(a) * 30, 0, -Math.cos(a) * 30], { parent: cr, glow: 1.6 }));
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.35, k.yawMid.y, -0.2], null, Y);
      b.a(w, 'flap', { ax: 'z', amp: 0.2, sp: 1.6, ph: sd > 0 ? 0 : 3.14 });
      for (let i = 0; i < 6; i++) b.p('oct', i % 2 ? 0xcff6ff : 0x9fe0ff, [sd * (0.45 + i * 0.28), 0.25 + i * 0.05, -i * 0.05], [0.16, 1.2 - i * 0.12, 0.07], [0, 0, sd * (70 - i * 9)], { parent: w, gloss: true, glow: i > 3 ? 1.5 : 0 });
    }
    const ch = b.g([0, k.h + 0.55, 0]);
    b.a(ch, 'spin', { sp: 0.5 });
    around(10, (a, i) => b.p('oct', 0xe8f8ff, [Math.cos(a) * 1.0, -0.15 - (i % 3) * 0.15, Math.sin(a) * 1.0], [0.1, 0.42, 0.1], null, { parent: ch, glow: 1.8 }));
    ring(b, 0xbff0ff, [0, 0, 0], 1.05, ch, { thin: true, th: 2, glow: 1.6, rot: [90, 0, 0] });
    around(6, (a) => b.p('hex', 0xcff6ff, [Math.cos(a) * (k.rad + 0.35), 0.75, Math.sin(a) * (k.rad + 0.35)], [0.32, 1.5, 0.32], null, { gloss: true }));
    b.p('ring', 0xbff0ff, [0, 0.06, 0], [k.rad * 3, 1, k.rad * 3], null, { glow: 1.8 });
  },
  prism(b, k, refs) {
    // Neon Lancer: a colossal neon lance, laser wings, a cyber halo and a holo-grid floor
    for (let i = 0; i < Math.max(1, refs.muzzles.length); i++) {
      const m = muz(refs, i);
      if (!m) continue;
      b.p('blade', 0x2af6ff, [m.p.x, m.p.y, m.p.z + 0.6], [0.4, 1.6, 0.4], [90, 0, 0], { parent: m.par, glow: 2.6 });
      around(4, (a) => b.p('torusThin', 0xff3af2, [m.p.x, m.p.y, m.p.z - 0.2 + a * 0.08], [0.5, 0.5, 3], null, { parent: m.par, glow: 2.4 }));
    }
    const Y = refs.yaw;
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.3, k.yawTop.y * 0.75, -0.35], null, Y);
      b.a(w, 'flap', { ax: 'z', amp: 0.12, sp: 1.4, ph: sd > 0 ? 0 : 3.1 });
      for (let i = 0; i < 6; i++) b.p('box', i % 2 ? 0xff3af2 : 0x2af6ff, [sd * (0.55 + i * 0.16), 0.5 - i * 0.2, -i * 0.04], [1.1 - i * 0.12, 0.06, 0.04], [0, 0, sd * (35 - i * 14)], { parent: w, glow: 2.4 });
    }
    const halo = b.g([k.yawTop.x, k.yawTop.y + 0.35, k.yawTop.z - 0.3], null, Y);
    b.a(halo, 'spin', { ax: 'z', sp: 1.2 });
    around(16, (a, i) => b.p('box', i % 2 ? 0x2af6ff : 0xff3af2, [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0], [0.22, 0.05, 0.03], [0, 0, a * R2D], { parent: halo, glow: 2.4 }));
    for (let i = 0; i < 4; i++) b.p('torusThin', i % 2 ? 0x2af6ff : 0xff3af2, [0, 0.05 + i * 0.01, 0], [k.rad * (1.6 + i * 0.45), k.rad * (1.6 + i * 0.45), 2], [90, 0, 0], { glow: 1.8 });
  },
  blade(b, k, refs) {
    // Porcelain Dancer: a towering painted fan, ribbon streamers, a storm of porcelain blades and a lotus throne
    const Y = refs.yaw;
    const fan = b.g([k.yawMid.x, k.yawTop.y * 0.75, k.yawMid.z - k.rad * 0.4], [-10, 0, 0], Y);
    around(13, (a, i) => b.p('box', i % 2 ? 0xfaf7f0 : 0x2342b0, [Math.cos(a / 2) * 0.75, Math.sin(a / 2) * 0.75, 0], [0.16, 1.4, 0.02], [0, 0, (a / 2) * R2D - 90], { parent: fan, gloss: true }), 0);
    b.p('torusThin', GOLD, [0, 0, 0.02], [2.9, 2.9, 3], [0, 0, 0], { parent: fan, gloss: true });
    const storm = b.g([0, k.h * 0.5, 0]);
    b.a(storm, 'spin', { sp: 2.4 });
    around(8, (a, i) => b.p('blade', i % 2 ? 0xfaf7f0 : 0x2342b0, [Math.cos(a) * (k.rad + 0.8), Math.sin(a * 3) * 0.2, Math.sin(a) * (k.rad + 0.8)], [0.35, 1.0, 0.1], [0, -a * R2D, 70], { parent: storm, gloss: true }));
    for (let i = 0; i < 4; i++) {
      const r = b.p('box', i % 2 ? GOLD : 0x2342b0, [0, k.h * 0.3 + i * 0.35, 0], [1.0, 0.05, 0.08], null, { gloss: true });
      b.a(r, 'orbit', { r: k.rad + 0.35, sp: 1.8, ph: i * 1.57, amp: 0.3 });
    }
    around(10, (a, i) => b.p('leaf', i % 2 ? 0x2342b0 : 0xfaf7f0, [Math.cos(a) * (k.rad + 0.1), 0.1, Math.sin(a) * (k.rad + 0.1)], [0.5, 0.9, 1], [-75, -a * R2D + 90, 0], { gloss: true }));
  },
  sage(b, k, refs) {
    // Obsidian Seer: a ring of floating monoliths, a blazing third eye, a magma staff halo and a lava sigil
    for (let i = 0; i < 6; i++) {
      const s = b.p('box', 0x141018, [0, 1.2 + (i % 2) * 0.6, 0], [0.4, 1.3, 0.25], null, { gloss: true });
      b.a(s, 'orbit', { r: k.rad + 0.7, sp: 0.45, ph: i * 1.047, amp: 0.25 });
      const g = b.p('box', 0xff5a14, [0, 1.2 + (i % 2) * 0.6, 0], [0.06, 1.0, 0.27], null, { glow: 2.2 });
      b.a(g, 'orbit', { r: k.rad + 0.7, sp: 0.45, ph: i * 1.047, amp: 0.25 });
    }
    const Y = refs.yaw;
    const eye = b.g([k.yawTop.x, k.yawTop.y + 0.5, k.yawTop.z + 0.2], null, Y);
    b.p('oct', 0xff5a14, [0, 0, 0], [0.6, 0.32, 0.12], null, { parent: eye, glow: 2.6 });
    b.p('sphere', 0x050505, [0, 0, 0.06], 0.14, null, { parent: eye });
    const ring2 = b.g([0, 0, 0], null, eye);
    b.a(ring2, 'spin', { ax: 'z', sp: 1.5 });
    around(8, (a) => b.p('cone', 0xff5a14, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [0.06, 0.24, 0.06], [0, 0, a * R2D - 90], { parent: ring2, glow: 2.4 }));
    const sig = b.g([0, 0.07, 0]);
    b.a(sig, 'spin', { sp: 0.3 });
    b.p('ring', 0xff5a14, [0, 0, 0], [k.rad * 3, 1, k.rad * 3], null, { parent: sig, glow: 2 });
    around(6, (a) => b.p('tri', 0xff5a14, [Math.cos(a) * k.rad * 1.2, 0.02, Math.sin(a) * k.rad * 1.2], [0.4, 0.4, 0.4], [-90, 0, a * R2D], { parent: sig, glow: 2 }));
  },
  rail(b, k, refs) {
    // Crystal Spire: giant crystal rails, floating crystal rings along the barrel, crystal fins and a prism crown
    const m = muz(refs);
    if (m) {
      for (const sd of [-1, 1]) b.p('oct', 0xbfe8ff, [m.p.x + sd * 0.32, m.p.y, m.p.z - 1.0], [0.25, 2.4, 0.25], [90, 0, 0], { parent: m.par, gloss: true, glow: 1.2 });
      for (let i = 0; i < 4; i++) {
        const rg = b.g([m.p.x, m.p.y, m.p.z - 0.3 - i * 0.55], null, m.par);
        b.a(rg, 'spin', { ax: 'z', sp: i % 2 ? 2 : -2 });
        around(6, (a) => b.p('oct', 0xe8f8ff, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], [0.08, 0.2, 0.08], [0, 0, a * R2D], { parent: rg, glow: 2 }));
      }
    }
    around(6, (a) => b.p('oct', 0xbfe8ff, [Math.cos(a) * (k.rad + 0.25), 0.9, Math.sin(a) * (k.rad + 0.25)], [0.3, 1.8, 0.3], [Math.sin(a) * 18, 0, -Math.cos(a) * 18], { gloss: true }));
    const c = b.p('oct', 0xe8f8ff, [k.yawTop.x, k.yawTop.y + 0.7, k.yawTop.z], [0.45, 1.0, 0.45], null, { parent: refs.yaw, glow: 2.4 });
    b.a(c, 'spin', { sp: 1.5 });
    b.a(c, 'pulse', { amp: 0.15, sp: 3 });
    b.p('ring', 0xbfe8ff, [0, 0.06, 0], [k.rad * 3, 1, k.rad * 3], null, { glow: 1.8 });
  },
  nova(b, k, refs) {
    // Clockwork Nova: giant flank gears, a brass cage round the sun, a chronometer, steam pipes and gauges
    for (const sd of [-1, 1]) {
      const g = b.g([sd * (k.rad + 0.15), 1.2, 0], [0, 90, 0]);
      b.a(g, 'spin', { ax: 'z', sp: sd * 0.9 });
      b.p('gear', 0xe0aa44, [0, 0, 0], [2.0, 2.0, 0.28], null, { parent: g, gloss: true });
      b.p('cyl', 0x44484f, [0, 0, 0], [0.4, 0.4, 0.4], [90, 0, 0], { parent: g });
      const g2 = b.g([sd * (k.rad + 0.2), 2.3, 0.6], [0, 90, 0]);
      b.a(g2, 'spin', { ax: 'z', sp: -sd * 1.8 });
      b.p('gear', 0xa8682a, [0, 0, 0], [0.9, 0.9, 0.22], null, { parent: g2, gloss: true });
      // axles and a brass strut so the gears are bolted on rather than floating
      b.p('cyl', 0x44484f, [sd * (k.rad * 0.5 + 0.05), 1.2, 0], [0.18, k.rad + 0.1, 0.18], [0, 0, 90], { gloss: true });
      b.p('cyl', 0x44484f, [sd * (k.rad * 0.55 + 0.1), 2.3, 0.6], [0.12, k.rad * 0.9 + 0.2, 0.12], [0, 0, 90], { gloss: true });
      b.p('box', 0xa8682a, [sd * (k.rad + 0.1), 1.75, 0.3], [0.1, 1.25, 0.12], [28, 0, 0], { gloss: true });
    }
    const Y = refs.yaw;
    const cage = b.g([0, k.yawMid.y, 0], null, Y);
    for (let i = 0; i < 3; i++) {
      const r = b.g([0, 0, 0], [i * 60, 0, 0], cage);
      b.a(r, 'spin', { ax: 'y', sp: 0.8 + i * 0.3 });
      ring(b, 0xe0aa44, [0, 0, 0], 1.3 + i * 0.1, r, { thin: true, th: 3, gloss: true, rot: [0, 0, 0] });
    }
    const cl = b.g([k.yawTop.x, k.yawTop.y + 0.5, k.yawTop.z], null, Y);
    b.p('cyl', 0xe0aa44, [0, 0, 0], [0.9, 0.15, 0.9], [90, 0, 0], { parent: cl, gloss: true });
    b.p('cyl', 0xf4efe2, [0, 0, 0.08], [0.76, 0.02, 0.76], [90, 0, 0], { parent: cl });
    const hand = b.g([0, 0, 0.1], null, cl);
    b.a(hand, 'spin', { ax: 'z', sp: -2 });
    b.p('box', 0x24262b, [0, 0.17, 0], [0.05, 0.34, 0.02], null, { parent: hand });
    around(4, (a) => {
      b.p('cyl', 0xa8682a, [Math.cos(a) * (k.rad + 0.3), 1.0, Math.sin(a) * (k.rad + 0.3)], [0.22, 2.0, 0.22], null, { gloss: true });
      const p = b.p('sphere', 0xf2f2ee, [Math.cos(a) * (k.rad + 0.3), 2.2, Math.sin(a) * (k.rad + 0.3)], 0.25, null, { opacity: 0.45, soft: true });
      b.a(p, 'float', { amp: 0.2, sp: 1.6, ph: a });
    }, Math.PI / 4);
  },
  storm(b, k, refs) {
    // Neon Tempest: a neon thundercloud halo, a ring of plasma bolts, conductor rods arcing at the base
    const cl = b.g([0, k.h + 0.2, 0]);
    b.a(cl, 'spin', { sp: 0.4 });
    around(10, (a, i) => b.p('sphere', i % 2 ? 0x181826 : 0x22223a, [Math.cos(a) * 1.3, Math.sin(a * 2) * 0.15, Math.sin(a) * 1.3], 0.55, null, { parent: cl, soft: true }));
    around(10, (a) => b.p('blade', 0x2af6ff, [Math.cos(a) * 1.3, -0.55, Math.sin(a) * 1.3], [0.1, 0.5, 0.1], null, { parent: cl, glow: 2.8 }), 0.3);
    for (let i = 0; i < 6; i++) {
      const s = b.p('blade', i % 2 ? 0x2af6ff : 0xff3af2, [0, 1.0 + (i % 3) * 0.45, 0], [0.18, 0.6, 0.18], null, { glow: 2.8 });
      b.a(s, 'orbit', { r: k.rad + 0.5, sp: 2.2, ph: i * 1.047, amp: 0.35 });
    }
    around(4, (a) => {
      const x = Math.cos(a) * (k.rad + 0.35), z = Math.sin(a) * (k.rad + 0.35);
      b.p('cyl8', 0x181826, [x, 0.9, z], [0.1, 1.8, 0.1]);
      const t = b.p('sphere', 0x2af6ff, [x, 1.85, z], 0.14, null, { glow: 3 });
      b.a(t, 'pulse', { amp: 0.5, sp: 6, ph: a });
    }, Math.PI / 4);
    b.p('ring', 0x2af6ff, [0, 0.06, 0], [k.rad * 3, 1, k.rad * 3], null, { glow: 2 });
  },
  mirror(b, k, refs) {
    // Porcelain Heliostat: a huge gold-and-cobalt sunburst, filigree rings, floating lanterns and gold pillars
    const Y = refs.yaw;
    const sb = b.g([k.yawTop.x, k.yawTop.y + 0.25, k.yawTop.z - 0.3], null, Y);
    b.a(sb, 'spin', { ax: 'z', sp: 0.4 });
    around(16, (a, i) => b.p('box', i % 2 ? GOLD : 0x2342b0, [Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0], [0.7, 0.1, 0.06], [0, 0, a * R2D], { parent: sb, gloss: true }));
    b.p('sphere', 0xffe08a, [0, 0, 0], 0.35, null, { parent: sb, glow: 2.8 });
    for (let i = 0; i < 2; i++) b.p('torusThin', GOLD, [0, 0.1 + i * 0.25, 0], [k.rad * (2.2 + i * 0.4), k.rad * (2.2 + i * 0.4), 3], [90, 0, 0], { gloss: true });
    for (let i = 0; i < 4; i++) {
      const l = b.g([0, 1.8 + (i % 2) * 0.4, 0]);
      b.a(l, 'orbit', { r: k.rad + 0.8, sp: 0.6, ph: i * 1.57, amp: 0.2 });
      b.p('sphere', 0xfaf7f0, [0, 0, 0], 0.26, null, { parent: l, gloss: true });
      b.p('torusThin', 0x2342b0, [0, 0, 0], [0.55, 0.55, 3], [90, 0, 0], { parent: l });
      b.p('sphere', 0xffe08a, [0, 0, 0], 0.13, null, { parent: l, glow: 2.8 });
    }
    around(4, (a) => {
      b.p('cyl', GOLD, [Math.cos(a) * (k.rad + 0.35), 0.9, Math.sin(a) * (k.rad + 0.35)], [0.24, 1.8, 0.24], null, { gloss: true });
      b.p('oct', 0x2342b0, [Math.cos(a) * (k.rad + 0.35), 1.95, Math.sin(a) * (k.rad + 0.35)], 0.24, null, { gloss: true });
    }, Math.PI / 4);
  },
};

// 1.5.7: Ultimates for the other 29 towers live in skins_ult2.js and share these helpers.
const ULT_HELP = { onTop, shroud, muz };
for (const [id, f] of Object.entries(ULT2)) ULT[id] = (b, k, refs) => f(b, k, refs, ULT_HELP);

// Builds a skinned tower. `fn` is the normal builder. Returns the refs like a builder would.
export function buildSkinned(skin, fn, b, root, visL, rawL) {
  if (skin.rarity === 'catastrophic' && CATA[skin.tower]) return CATA[skin.tower](b, visL, rawL, root);
  const refs = fn(b, visL, rawL) || {};
  if (skin.rarity === 'common') recolor(root, skin.palette);
  else if (skin.rarity === 'rare') {
    recolor(root, skin.palette);
    swapShapes(root, KIT_SWAP[skin.kit]);
    if (KITS[skin.kit]) KITS[skin.kit](b, bounds(root, refs.yaw), refs.yaw, KIT_ACCENT[skin.kit]);
  } else if (skin.rarity === 'ultimate') {
    restyle(root, skin.style);
    exaggerate(refs, 1.22);
    if (ULT[skin.tower]) ULT[skin.tower](b, bounds(root, refs.yaw), refs);
  }
  return refs;
}
