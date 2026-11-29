// Tower skin rendering (1.5). Applied while a tower model is built, before static parts are merged,
// so skinned towers cost the same to draw as normal ones.
import * as THREE from 'three';
import { toon, glow } from '../engine/materials.js';
import { PALETTES } from '../data/skins.js';
import { around, ring } from './kit.js';
import { CATA } from './skins_cata.js';

const GOLD = 0xffcf4a;
const _c = new THREE.Color(), _hsl = {};

// ---------------------------------------------------------------- material rewriting
// fn(color THREE.Color) -> hex or null (keep). Rebuilds each mesh material through the toon/glow caches.
function rewrite(root, fn, extra = {}) {
  const memo = new Map();
  root.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const m = o.material, ud = m.userData;
    if (memo.has(m.uuid)) { o.material = memo.get(m.uuid); return; }
    let out = m;
    if (ud.toonBase) {
      const hex = fn(new THREE.Color(ud.toonBase.color), false);
      const o2 = { ...ud.toonBase.o, ...(extra.toon || {}) };
      if (hex && hex.glow) out = glow(hex.c, hex.glow, { opacity: o2.opacity });
      else if (hex !== null && hex !== undefined) out = toon(hex.c ?? hex, { ...o2, ...(hex.o || {}) });
    } else if (ud.glowBase) {
      const hex = fn(new THREE.Color(ud.glowBase.color), true);
      if (hex !== null && hex !== undefined) out = glow(hex.c ?? hex, hex.glow || ud.glowBase.intensity, ud.glowBase.o);
    }
    memo.set(m.uuid, out);
    o.material = out;
  });
}

// Palette recolor: saturated colours move to the palette hue (keeping some of their spread),
// neutrals get a light tint; eye whites, pupils and near-blacks stay as they are.
export function recolor(root, paletteId) {
  const P = PALETTES[paletteId];
  if (!P) return;
  rewrite(root, (c) => {
    c.getHSL(_hsl);
    const { h, s, l } = _hsl;
    if (l > 0.9 && s < 0.2) return null;
    if (l < 0.07) return null;
    if (s < 0.14) return _c.setHSL(P.hue / 360, 0.08, Math.min(0.95, l * (0.85 + P.l * 0.15))).getHex();
    const spread = (((h * 360) % 60) - 30) * 0.4;
    const nh = ((((P.hue + spread) % 360) + 360) % 360) / 360;
    return _c.setHSL(nh, Math.min(1, s * P.s), Math.min(0.92, Math.max(0.06, l * P.l))).getHex();
  });
}

// Ultimate styles: a whole new material look.
export function restyle(root, style) {
  const S = {
    neon: (c, isGlow) => {
      c.getHSL(_hsl);
      if (_hsl.l > 0.88 && _hsl.s < 0.2) return null; // eye whites
      if (_hsl.s > 0.3 || isGlow) return { c: _c.setHSL(_hsl.h, 1, 0.55).getHex(), glow: 1.9 };
      return _hsl.l < 0.25 ? 0x0d0d14 : 0x1c1c2a;
    },
    porcelain: (c) => {
      c.getHSL(_hsl);
      if (_hsl.l < 0.07) return null;
      if (_hsl.s > 0.35 && _hsl.l < 0.75) return { c: 0x2a4ab8, o: { gloss: true } };
      return { c: _hsl.l > 0.5 ? 0xf6f2ea : 0xd8d2c8, o: { gloss: true } };
    },
    crystal: (c, isGlow) => {
      c.getHSL(_hsl);
      if (_hsl.l > 0.9 && _hsl.s < 0.2) return null;
      if (isGlow) return { c: 0xe8f8ff, glow: 2.6 };
      return { c: _c.setHSL(0.52 + _hsl.h * 0.1, 0.55, 0.62 + _hsl.l * 0.25).getHex(), o: { gloss: true, emissive: 0x3a8aff, ei: 0.25 } };
    },
    obsidian: (c, isGlow) => {
      c.getHSL(_hsl);
      if (_hsl.l > 0.9 && _hsl.s < 0.2) return null;
      if (isGlow || (_hsl.s > 0.55 && _hsl.l > 0.45)) return { c: 0xff6a1a, glow: 2.2 };
      return { c: _hsl.l > 0.45 ? 0x3a3038 : 0x1a1520, o: { gloss: true } };
    },
    clockwork: (c, isGlow) => {
      c.getHSL(_hsl);
      if (_hsl.l > 0.9 && _hsl.s < 0.2) return null;
      if (isGlow) return { c: 0xffb347, glow: 2.2 };
      if (_hsl.s > 0.3) return { c: _hsl.l > 0.45 ? 0xd9a441 : 0xa86a2a, o: { gloss: true } };
      return { c: _hsl.l > 0.45 ? 0x9aa0a8 : 0x4a4e56, o: { gloss: true } };
    },
  }[style];
  if (S) rewrite(root, S);
}

// ---------------------------------------------------------------- Rare parts kits
// Placed from the model's bounds: a crown follows the aiming part, banners and base trims stay put.
function bounds(root, yaw) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const top = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2);
  const rad = Math.max(0.6, Math.min(1.8, Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2));
  let yawTop = top.clone();
  if (yaw) {
    yaw.updateMatrixWorld(true);
    const yb = new THREE.Box3().setFromObject(yaw);
    if (!yb.isEmpty()) yawTop = yaw.worldToLocal(new THREE.Vector3((yb.min.x + yb.max.x) / 2, yb.max.y, (yb.min.z + yb.max.z) / 2));
  }
  return { box, top, rad, yawTop };
}

const KITS = {
  regal(b, k, yaw, accent) {
    const cr = b.g([k.yawTop.x, k.yawTop.y + 0.08, k.yawTop.z], null, yaw);
    ring(b, GOLD, [0, 0, 0], 0.32, cr, { thin: true, th: 3, rot: [90, 0, 0] });
    around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.32, 0.18, Math.sin(a) * 0.32], [0.1, 0.3, 0.1], null, { parent: cr, gloss: true }));
    b.p('oct', accent, [0, 0.2, 0.33], 0.12, null, { parent: cr, glow: 2.2 });
    b.p('torusThin', GOLD, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 2], [90, 0, 0], { gloss: true });
    for (const sd of [-1, 1]) {
      const x = sd * (k.rad + 0.25);
      b.p('cyl8', 0x5a3a22, [x, 0.9, -0.3], [0.06, 1.8, 0.06]);
      b.p('sphere', GOLD, [x, 1.82, -0.3], 0.1, null, { gloss: true });
      const fl = b.g([x, 1.55, -0.3]);
      b.a(fl, 'swing', { ax: 'y', amp: 0.25, sp: 1.6, ph: sd });
      b.p('box', accent, [sd * 0.24, -0.2, 0], [0.46, 0.6, 0.03], null, { parent: fl });
      b.p('box', GOLD, [sd * 0.24, -0.52, 0], [0.46, 0.05, 0.035], null, { parent: fl });
    }
  },
  arcane(b, k, yaw, accent) {
    const h = Math.max(0.8, k.top.y * 0.55);
    for (let i = 0; i < 3; i++) {
      const s = b.p('oct', accent, [0, h, 0], [0.14, 0.24, 0.14], null, { glow: 2.4 });
      b.a(s, 'orbit', { r: k.rad + 0.35, sp: 1.0, ph: i * 2.09, amp: 0.15 });
    }
    const halo = b.g([k.yawTop.x, k.yawTop.y + 0.35, k.yawTop.z], [90, 0, 0], yaw);
    b.a(halo, 'spin', { ax: 'z', sp: 0.8 });
    b.p('torusThin', accent, [0, 0, 0], [0.7, 0.7, 2], [0, 0, 0], { parent: halo, glow: 1.8 });
    around(6, (a) => b.p('box', accent, [Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0], [0.04, 0.1, 0.02], [0, 0, a * 57.3], { parent: halo, glow: 2 }));
    b.p('ring', accent, [0, 0.06, 0], [k.rad * 2.4, 1, k.rad * 2.4], null, { glow: 1.2 });
  },
  tech(b, k, yaw, accent) {
    const m = b.g([k.yawTop.x - 0.15, k.yawTop.y, k.yawTop.z - 0.15], null, yaw);
    b.p('cyl8', 0x4a4e56, [0, 0.3, 0], [0.05, 0.6, 0.05], null, { parent: m });
    const dish = b.g([0, 0.62, 0], null, m);
    b.a(dish, 'spin', { sp: 1.4 });
    b.p('hemi', 0xd8dde4, [0, 0, 0.05], [0.42, 0.14, 0.42], [-70, 0, 0], { parent: dish, gloss: true });
    b.p('sphere', accent, [0, 0.0, 0.18], 0.06, null, { parent: dish, glow: 2.4 });
    b.p('torusThin', accent, [0, 0.12, 0], [k.rad * 2.2, k.rad * 2.2, 2], [90, 0, 0], { glow: 1.8 });
    const dr = b.g([0, Math.max(1.2, k.top.y * 0.7), 0]);
    const drone = b.p('sphere', 0x3a3d44, [0, 0, 0], 0.18, null, { parent: dr, gloss: true });
    b.a(drone, 'orbit', { r: k.rad + 0.5, sp: 1.3, amp: 0.2 });
    b.p('torusThin', accent, [0, 0, 0], [0.4, 0.4, 2], [90, 0, 0], { parent: drone, glow: 2 });
  },
  nature(b, k, yaw, accent) {
    around(9, (a, i) => b.p('leaf', i % 2 ? 0x4fa83a : 0x3a8a2e, [Math.cos(a) * (k.rad + 0.1), 0.2, Math.sin(a) * (k.rad + 0.1)], [0.25, 0.45, 1], [-60, -a * 57.3 + 90, 0]));
    const cr = b.g([k.yawTop.x, k.yawTop.y + 0.05, k.yawTop.z], null, yaw);
    around(6, (a, i) => b.p('sphere', i % 2 ? 0xff8fb8 : 0xffe066, [Math.cos(a) * 0.28, 0.05, Math.sin(a) * 0.28], 0.11, null, { parent: cr }));
    around(6, (a) => b.p('leaf', 0x5ab83f, [Math.cos(a + 0.5) * 0.3, 0.02, Math.sin(a + 0.5) * 0.3], [0.12, 0.25, 1], [-80, -a * 57.3, 0], { parent: cr }));
    for (let i = 0; i < 2; i++) {
      const f = b.p('sphere', 0xfff08a, [0, Math.max(1, k.top.y * 0.6) + i * 0.4, 0], 0.07, null, { glow: 3 });
      b.a(f, 'orbit', { r: k.rad + 0.3 + i * 0.3, sp: 0.8 + i * 0.5, ph: i * 3, amp: 0.3 });
    }
  },
  infernal(b, k, yaw, accent) {
    const cr = b.g([k.yawTop.x, k.yawTop.y - 0.05, k.yawTop.z], null, yaw);
    for (const sd of [-1, 1]) {
      b.p('cone', 0x2a1a1a, [sd * 0.22, 0.2, 0], [0.12, 0.45, 0.12], [0, 0, sd * -35], { parent: cr, gloss: true });
      b.p('cone', 0x2a1a1a, [sd * 0.36, 0.42, 0], [0.08, 0.25, 0.08], [0, 0, sd * -70], { parent: cr, gloss: true });
    }
    for (let i = 0; i < 3; i++) {
      const e = b.p('ico1', 0xff6a1a, [0, Math.max(0.9, k.top.y * 0.5) + i * 0.2, 0], 0.13, null, { glow: 2.6 });
      b.a(e, 'orbit', { r: k.rad + 0.3, sp: 1.6, ph: i * 2.09, amp: 0.25 });
    }
    around(8, (a) => b.p('cone', 0x2a1a1a, [Math.cos(a) * (k.rad + 0.15), 0.18, Math.sin(a) * (k.rad + 0.15)], [0.12, 0.36, 0.12], null, { gloss: true }));
  },
  frost(b, k, yaw, accent) {
    const cr = b.g([k.yawTop.x, k.yawTop.y, k.yawTop.z], null, yaw);
    around(6, (a, i) => b.p('oct', 0xcff6ff, [Math.cos(a) * 0.25, 0.15 + (i % 2) * 0.1, Math.sin(a) * 0.25], [0.08, 0.36 + (i % 2) * 0.16, 0.08], [Math.sin(a) * 15, 0, -Math.cos(a) * 15], { parent: cr, glow: 1.3 }));
    const sf = b.p('star', 0xe8fbff, [0, Math.max(1.1, k.top.y * 0.65), 0], 0.22, null, { glow: 2 });
    b.a(sf, 'orbit', { r: k.rad + 0.4, sp: 0.9, amp: 0.2 });
    b.a(sf, 'spin', { ax: 'y', sp: 2 });
    b.p('torusThin', 0xe8fbff, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 3], [90, 0, 0], { glow: 1.2 });
    around(7, (a) => b.p('oct', 0xbff0ff, [Math.cos(a) * (k.rad + 0.2), 0.25, Math.sin(a) * (k.rad + 0.2)], [0.12, 0.45, 0.12], null, { gloss: true }));
  },
  celestial(b, k, yaw, accent) {
    const moon = b.p('sphere', 0xf4f0e2, [0, Math.max(1.4, k.top.y * 0.8), 0], 0.22, null, { gloss: true });
    b.a(moon, 'orbit', { r: k.rad + 0.55, sp: 0.6, amp: 0.15 });
    for (let i = 0; i < 4; i++) {
      const st = b.p('star4', 0xfff2b0, [0, Math.max(0.8, k.top.y * 0.5) + (i % 2) * 0.5, 0], 0.13, null, { glow: 2.8 });
      b.a(st, 'orbit', { r: k.rad + 0.2 + i * 0.15, sp: -0.9 - i * 0.2, ph: i * 1.6, amp: 0.2 });
    }
    const halo = b.g([k.yawTop.x, k.yawTop.y + 0.25, k.yawTop.z], null, yaw);
    b.a(halo, 'spin', { sp: 0.7 });
    ring(b, 0xfff2b0, [0, 0, 0], 0.36, halo, { thin: true, th: 2, glow: 2, rot: [90, 0, 0] });
  },
  steam(b, k, yaw, accent) {
    for (const sd of [-1, 1]) {
      const x = sd * (k.rad * 0.6), z = -k.rad * 0.7;
      b.p('cyl', 0xa86a2a, [x, k.top.y * 0.55, z], [0.18, k.top.y * 0.9, 0.18], null, { gloss: true });
      b.p('cyl', 0x4a4e56, [x, k.top.y * 1.02, z], [0.24, 0.08, 0.24]);
      const p = b.p('sphere', 0xf2f2ee, [x, k.top.y * 1.15, z], 0.16, null, { opacity: 0.5, soft: true });
      b.a(p, 'float', { amp: 0.15, sp: 2, ph: sd });
    }
    const g = b.g([k.rad + 0.05, Math.max(0.6, k.top.y * 0.45), 0], [0, 90, 0]);
    b.a(g, 'spin', { ax: 'z', sp: 1.2 });
    b.p('gear', 0xd9a441, [0, 0, 0], [0.7, 0.7, 0.18], null, { parent: g, gloss: true });
    b.p('torusThin', 0xd9a441, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 2], [90, 0, 0], { gloss: true });
  },
};

// ---------------------------------------------------------------- Ultimate extras (per tower, on top of the style)
const ULT = {
  mirror(b, k, yaw) {
    // porcelain heliostat: blue-and-white tiles, a gold sunburst and floating tea-set lanterns
    const sb = b.g([k.yawTop.x, k.yawTop.y + 0.2, k.yawTop.z], null, yaw);
    b.a(sb, 'spin', { ax: 'y', sp: 0.5 });
    around(12, (a, i) => b.p('box', i % 2 ? GOLD : 0x2a4ab8, [Math.cos(a) * 0.5, 0, Math.sin(a) * 0.5], [0.35, 0.05, 0.08], [0, -a * 57.3, 0], { parent: sb, gloss: true }));
    for (let i = 0; i < 3; i++) {
      const l = b.p('sphere', 0xf6f2ea, [0, 1.6 + i * 0.3, 0], 0.18, null, { gloss: true });
      b.a(l, 'orbit', { r: k.rad + 0.5, sp: 0.7, ph: i * 2.09, amp: 0.2 });
      const lg = b.p('sphere', 0xffe08a, [0, 1.6 + i * 0.3, 0], 0.09, null, { glow: 2.6 });
      b.a(lg, 'orbit', { r: k.rad + 0.5, sp: 0.7, ph: i * 2.09, amp: 0.2 });
    }
  },
  pellet(b, k, yaw) {
    // neon trooper: glowing visor band, holographic shoulder rings and a hover ring underfoot
    b.p('torusThin', 0x2af6ff, [0, 0.15, 0], [k.rad * 2, k.rad * 2, 3], [90, 0, 0], { glow: 2.4 });
    const hr = b.g([k.yawTop.x, k.yawTop.y - 0.35, k.yawTop.z], null, yaw);
    b.a(hr, 'spin', { sp: 2 });
    ring(b, 0xff3af2, [0, 0, 0], 0.5, hr, { thin: true, th: 2, glow: 2.2, rot: [90, 0, 0] });
    for (let i = 0; i < 2; i++) {
      const c = b.p('box', 0x2af6ff, [0, 1.0 + i * 0.5, 0], [0.12, 0.12, 0.12], null, { glow: 2.4 });
      b.a(c, 'orbit', { r: k.rad + 0.3, sp: 2.2, ph: i * 3.1, amp: 0.1 });
      b.a(c, 'spin', { ax: 'y', sp: 3 });
    }
  },
  cannon(b, k, yaw) {
    // obsidian battery: magma vents, a smouldering crown of spikes and ember smoke
    around(6, (a) => b.p('cone', 0x1a1520, [Math.cos(a) * (k.rad + 0.1), 0.35, Math.sin(a) * (k.rad + 0.1)], [0.18, 0.7, 0.18], null, { gloss: true }));
    around(6, (a) => b.p('sphere', 0xff6a1a, [Math.cos(a + 0.5) * (k.rad * 0.9), 0.12, Math.sin(a + 0.5) * (k.rad * 0.9)], 0.12, null, { glow: 2.4 }));
    for (let i = 0; i < 3; i++) {
      const s = b.p('sphere', 0x3a3038, [k.yawTop.x, k.yawTop.y + 0.4 + i * 0.35, k.yawTop.z - 0.3], 0.18 + i * 0.07, null, { parent: yaw, opacity: 0.6, soft: true });
      b.a(s, 'float', { amp: 0.15, sp: 1.4, ph: i });
    }
  },
  frost(b, k, yaw) {
    // crystal wisp: a chandelier of prisms and an ice-glass halo
    const ch = b.g([0, k.top.y + 0.2, 0]);
    b.a(ch, 'spin', { sp: 0.6 });
    around(8, (a, i) => b.p('oct', 0xe8f8ff, [Math.cos(a) * 0.6, -0.1 - (i % 3) * 0.12, Math.sin(a) * 0.6], [0.08, 0.3, 0.08], null, { parent: ch, glow: 1.6 }));
    ring(b, 0xbff0ff, [0, 0, 0], 0.65, ch, { thin: true, th: 2, glow: 1.4, rot: [90, 0, 0] });
    around(5, (a) => b.p('oct', 0xcff6ff, [Math.cos(a) * (k.rad + 0.2), 0.3, Math.sin(a) * (k.rad + 0.2)], [0.18, 0.7, 0.18], [Math.sin(a) * 12, 0, 0], { gloss: true }));
  },
  prism(b, k, yaw) {
    // neon lancer: laser wings, a cyber halo and scanning grid floor
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.25, k.yawTop.y * 0.75, -0.3], null, yaw);
      b.a(w, 'flap', { ax: 'z', amp: 0.12, sp: 1.5, ph: sd > 0 ? 0 : 3.1 });
      for (let i = 0; i < 3; i++) b.p('box', i === 1 ? 0xff3af2 : 0x2af6ff, [sd * (0.45 + i * 0.12), 0.25 - i * 0.22, 0], [0.7 - i * 0.12, 0.05, 0.03], [0, 0, sd * (25 - i * 20)], { parent: w, glow: 2.4 });
    }
    b.p('ring', 0x2af6ff, [0, 0.05, 0], [k.rad * 2.6, 1, k.rad * 2.6], null, { glow: 1.6 });
  },
  blade(b, k, yaw) {
    // porcelain dancer: painted fan, ribbons and a blue-glaze lotus base
    around(8, (a) => b.p('leaf', 0x2a4ab8, [Math.cos(a) * (k.rad + 0.05), 0.08, Math.sin(a) * (k.rad + 0.05)], [0.35, 0.6, 1], [-80, -a * 57.3 + 90, 0], { gloss: true }));
    const fan = b.g([k.yawTop.x, k.yawTop.y + 0.1, k.yawTop.z - 0.25], [-20, 0, 0], yaw);
    around(7, (a, i) => b.p('box', i % 2 ? 0xf6f2ea : 0x2a4ab8, [Math.cos(a / 2) * 0.3, Math.sin(a / 2) * 0.3, 0], [0.08, 0.5, 0.02], [0, 0, a / 2 * 57.3 - 90], { parent: fan, gloss: true }), 0);
    for (let i = 0; i < 2; i++) {
      const r = b.p('box', GOLD, [0, 1.2 + i * 0.4, 0], [0.5, 0.04, 0.04], null, { gloss: true });
      b.a(r, 'orbit', { r: k.rad + 0.3, sp: 1.8, ph: i * 3.1, amp: 0.25 });
    }
  },
  sage(b, k, yaw) {
    // obsidian seer: a magma-cracked monolith orbit and a burning third eye
    for (let i = 0; i < 4; i++) {
      const s = b.p('oct', 0x1a1520, [0, 1.0 + (i % 2) * 0.6, 0], [0.22, 0.6, 0.22], null, { gloss: true });
      b.a(s, 'orbit', { r: k.rad + 0.45, sp: 0.5, ph: i * 1.57, amp: 0.2 });
    }
    b.p('sphere', 0xff6a1a, [k.yawTop.x, k.yawTop.y + 0.3, k.yawTop.z + 0.1], 0.16, null, { parent: yaw, glow: 3 });
    ring(b, 0xff6a1a, [0, 0.08, 0], k.rad + 0.3, null, { thin: true, th: 2, glow: 1.8, rot: [90, 0, 0] });
  },
  rail(b, k, yaw) {
    // crystal spire: crystal fins and a prism crown that hums with light
    around(4, (a) => b.p('oct', 0xbfe8ff, [Math.cos(a) * (k.rad + 0.1), 0.6, Math.sin(a) * (k.rad + 0.1)], [0.2, 1.2, 0.2], [Math.sin(a) * 15, 0, -Math.cos(a) * 15], { gloss: true }));
    const c = b.p('oct', 0xe8f8ff, [k.yawTop.x, k.yawTop.y + 0.45, k.yawTop.z], [0.3, 0.6, 0.3], null, { parent: yaw, glow: 2.2 });
    b.a(c, 'spin', { sp: 1.5 });
    b.a(c, 'pulse', { amp: 0.15, sp: 3 });
  },
  nova(b, k, yaw) {
    // clockwork nova: brass gears on the flanks and a ticking chronometer above the barrel
    for (const sd of [-1, 1]) {
      const g = b.g([sd * (k.rad + 0.05), 0.9, 0], [0, 90, 0]);
      b.a(g, 'spin', { ax: 'z', sp: sd * 1.1 });
      b.p('gear', 0xd9a441, [0, 0, 0], [1.1, 1.1, 0.2], null, { parent: g, gloss: true });
    }
    const cl = b.g([k.yawTop.x, k.yawTop.y + 0.35, k.yawTop.z], null, yaw);
    b.p('cyl', 0xd9a441, [0, 0, 0], [0.55, 0.12, 0.55], [90, 0, 0], { parent: cl, gloss: true });
    b.p('cyl', 0xf4efe2, [0, 0, 0.065], [0.45, 0.02, 0.45], [90, 0, 0], { parent: cl });
    const hand = b.g([0, 0, 0.08], null, cl);
    b.a(hand, 'spin', { ax: 'z', sp: -2 });
    b.p('box', 0x24262b, [0, 0.1, 0], [0.03, 0.2, 0.02], null, { parent: hand });
  },
  storm(b, k, yaw) {
    // neon tempest: a crackling ring of plasma bolts circling the caller
    for (let i = 0; i < 4; i++) {
      const s = b.p('blade', i % 2 ? 0x2af6ff : 0xff3af2, [0, 1.2 + (i % 2) * 0.5, 0], [0.12, 0.4, 0.12], null, { glow: 2.6 });
      b.a(s, 'orbit', { r: k.rad + 0.35, sp: 2.2, ph: i * 1.57, amp: 0.3 });
    }
    b.p('torusThin', 0x2af6ff, [0, 0.1, 0], [k.rad * 2.4, k.rad * 2.4, 2], [90, 0, 0], { glow: 2 });
  },
};

const KIT_ACCENT = { regal: 0xd8344a, arcane: 0xb98cff, tech: 0x2fe0ff, nature: 0x8fe86a, infernal: 0xff6a1a, frost: 0xbff0ff, celestial: 0xfff2b0, steam: 0xffb347 };

// Builds a skinned tower. `fn` is the normal builder. Returns the refs like a builder would.
export function buildSkinned(skin, fn, b, root, visL, rawL) {
  if (skin.rarity === 'catastrophic' && CATA[skin.tower]) return CATA[skin.tower](b, visL, rawL, root);
  const refs = fn(b, visL, rawL) || {};
  if (skin.rarity === 'common') recolor(root, skin.palette);
  else if (skin.rarity === 'rare') {
    recolor(root, skin.palette);
    KITS[skin.kit] && KITS[skin.kit](b, bounds(root, refs.yaw), refs.yaw, KIT_ACCENT[skin.kit]);
  } else if (skin.rarity === 'ultimate') {
    restyle(root, skin.style);
    ULT[skin.tower] && ULT[skin.tower](b, bounds(root, refs.yaw), refs.yaw);
  }
  return refs;
}
