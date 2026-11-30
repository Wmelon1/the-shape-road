// Shared building kit for tower models (v1.1 "orb" redesign).
// Humanoids are built from glossy, floating, disconnected orbs (orbMan); entities and turrets
// reuse the same eyes, bases and trim helpers so the roster reads as one family.
import * as THREE from 'three';

export const INK = 0x2b2340, GOLD = 0xf2c14e, WHITE = 0xf7f4ee, STONE = 0xc4bdae, STONE_D = 0x948c7e;
export const IRON = 0x434a58, IRON_D = 0x2e333d, STEEL = 0x8ea2c4, WOOD = 0x9a6a44, WOOD_D = 0x6e4a2e;
export const TAU = Math.PI * 2, R2D = 180 / Math.PI;

export const rnd = (a, b) => a + Math.random() * (b - a);

// Calls fn(angle, i) for n points around a circle.
export function around(n, fn, off = 0) {
  for (let i = 0; i < n; i++) fn((i / n) * TAU + off, i);
}

// Glossy orb (d = diameter, or [x,y,z] diameters).
export function orb(b, col, pos, d, parent, o = {}) {
  return b.p(o.geo || 'orb', col, pos, d, o.rot || null, { gloss: !o.flat, parent, ...o });
}

// Flat-lying torus ring of radius rad (tube thickness scaled by th).
export function ring(b, col, pos, rad, parent, o = {}) {
  return b.p(o.thin ? 'torusThin' : 'torus', col, pos, [rad * 2, rad * 2, o.th ?? 1], o.rot || [90, 0, 0], { parent, shadow: false, ...o });
}

export function muzzleAt(parent, pos) {
  const m = new THREE.Object3D();
  m.position.set(pos[0], pos[1], pos[2]);
  parent.add(m);
  return m;
}

export function goldTrim(b, y, r, parent) {
  return b.p('torusThin', GOLD, [0, y, 0], [r * 2, r * 2, 1.2], [90, 0, 0], { parent, gloss: true, shadow: false });
}

// Big cartoon eyes (white, coloured iris, pupil, sparkle) that blink and glance around.
export function eyes(b, parent, o = {}) {
  const s = o.s ?? 1, sep = (o.sep ?? 0.165) * s;
  const g = b.g(o.pos || [0, 0.05 * s, 0.335 * s], null, parent);
  if (o.blink !== false) b.a(g, 'blink', { r: rnd(2.8, 5.4) });
  const look = b.g([0, 0, 0], null, g);
  b.a(look, 'glance', { ax: 'x', amp: 0.024 * s, sp: 0.45, prop: 'pos', idle: true });
  const n = o.count ?? 2;
  const xs = n === 1 ? [0] : [-1, 1];
  const ew = (o.w ?? 0.3) * s, eh = (o.h ?? 0.4) * s;
  for (const sd of xs) {
    const ry = sd * (o.wrap ?? 20);
    const x = sd * sep;
    b.p('sphere', o.white ?? WHITE, [x, 0, 0], [ew, eh, ew * 0.6], [0, ry, 0], { parent: g, shadow: false });
    const ez = ew * 0.24;
    b.p('sphere', o.iris ?? 0x35c4d8, [x + sd * 0.006 * s, -eh * 0.04, ez], [ew * 0.74, eh * 0.7, ew * 0.25], [0, ry, 0], { parent: look, shadow: false, glow: o.irisGlow });
    b.p('sphere', o.pupil ?? INK, [x + sd * 0.008 * s, -eh * 0.08, ez + ew * 0.09], [ew * 0.44, eh * 0.48, ew * 0.15], [0, ry, 0], { parent: look, shadow: false });
    b.p('sphere', 0xffffff, [x + ew * 0.16, eh * 0.11, ez + ew * 0.17], ew * 0.2, null, { parent: look, glow: 1.6, shadow: false });
    if (o.lid !== undefined) {
      b.p('sphere', o.lid, [x, eh * (o.lidY ?? 0.36), ew * 0.02], [ew * 1.18, eh * 0.5, ew * 0.72], [0, ry, -sd * (o.lidTilt ?? 14)], { parent: g, shadow: false, gloss: true });
    }
  }
  return g;
}

// Glowing slit eyes (for golems, masks, machines).
export function slitEyes(b, parent, o = {}) {
  const s = o.s ?? 1;
  const g = b.g(o.pos || [0, 0.04 * s, 0.38 * s], null, parent);
  if (o.blink !== false) b.a(g, 'blink', { r: rnd(3.5, 6) });
  for (const sd of [-1, 1]) {
    b.p('box', o.col ?? 0x6ff0d0, [sd * (o.sep ?? 0.15) * s, 0, 0], [0.16 * s, 0.07 * s, 0.04 * s], [0, sd * 15, -sd * (o.tilt ?? 8)], { parent: g, glow: 2.6, shadow: false });
  }
  return g;
}

/**
 * The floating orb humanoid.
 * P: s (scale), col (body), limb, foot, chest, hand, shoulder, headCol, hs (head diameter),
 *    arm: [[x,y,z],[x,y,z]] pose of each arm in degrees, eye: options for eyes(), legs:false,
 *    geo/flat for faceted (stone) builds, noHead.
 * Returns refs: root, up (upper body), torso, head, eyes, arms[], hands[], shoulders[], legs[].
 */
export function orbMan(b, parent, P = {}) {
  const s = P.s ?? 1, col = P.col ?? 0x7f86e8, limb = P.limb ?? col, foot = P.foot ?? limb;
  const po = P.geo ? { geo: P.geo, flat: true } : {};
  const k = P.bulk ?? 1; // part size multiplier (chunkier builds)
  const R = { arms: [], hands: [], shoulders: [], legs: [], handOrbs: [] };
  const root = b.g([0, 0, 0], null, parent);
  R.root = root;
  if (P.legs !== false) {
    for (const sd of [-1, 1]) {
      const leg = b.g([sd * 0.28 * s, 0, 0], [0, sd * -6, 0], root);
      b.p('hemi', foot, [sd * 0.03 * s, 0, 0.07 * s], [0.46 * s * k, 0.42 * s * k, 0.62 * s * k], null, { parent: leg, gloss: !P.geo, flat: !!P.geo });
      orb(b, limb, [sd * 0.01 * s, 0.45 * s, 0], 0.3 * s * k, leg, po);
      const th = orb(b, limb, [0, 0.8 * s, 0], 0.33 * s * k, leg, po);
      b.a(th, 'float', { amp: 0.014 * s, sp: 1.9 });
      R.legs.push(leg);
    }
  }
  const up = b.g([0, 0, 0], null, root);
  R.up = up;
  b.a(up, 'bob', { amp: 0.026 * s, sp: 2.1 });
  R.pelvis = orb(b, P.pelvis ?? col, [0, 1.14 * s, 0], [0.58 * s * k, 0.38 * s * k, 0.48 * s * k], up, po);
  const torso = b.g([0, 1.72 * s, 0], null, up);
  torso.userData.skinAnchor = 'torso'; // skins hang capes / backpacks here
  b.a(torso, 'breathe', { amp: 0.028, sp: 2.1 });
  R.torso = torso;
  R.chest = orb(b, P.chest ?? col, [0, 0, 0], [0.84 * s * k, 0.74 * s * k, 0.66 * s * k], torso, po);
  const hs = P.hs ?? 0.86;
  const head = b.g([0, (2.17 + hs * 0.5) * s, 0.02 * s], null, up);
  head.userData.skinAnchor = 'head'; // skins put crowns / horns / halos here
  R.head = head;
  b.a(head, 'glance', { ax: 'y', amp: 0.42, sp: 0.32, idle: true });
  b.a(head, 'float', { amp: 0.022 * s, sp: 1.6 });
  if (!P.noHead) {
    R.headOrb = orb(b, P.headCol ?? col, [0, 0, 0], hs * s, head, P.headGeo ? { geo: P.headGeo, flat: true } : po);
    R.headOrb.userData.skinAnchor = 'headOrb';
    if (P.eyes !== false) R.eyes = (P.slit ? slitEyes : eyes)(b, head, { s: (s * hs) / 0.86, ...P.eye });
  }
  [-1, 1].forEach((sd, i) => {
    const sh = b.g([sd * 0.6 * s, 1.9 * s, 0], null, up);
    const so = orb(b, P.shoulder ?? col, [sd * 0.04 * s, 0, 0], 0.4 * s * k, sh, po);
    b.a(so, 'float', { amp: 0.018 * s, sp: 2 });
    const pose = (P.arm && P.arm[i]) || [4, 0, sd * 10];
    const arm = b.g([sd * 0.08 * s, -0.04 * s, 0], pose, sh);
    orb(b, limb, [0, -0.37 * s, 0], 0.3 * s * k, arm, po);
    orb(b, limb, [0, -0.69 * s, 0], 0.28 * s * k, arm, po);
    const hand = b.g([0, -1.02 * s, 0], null, arm);
    hand.quaternion.copy(arm.quaternion).invert();
    R.handOrbs.push(orb(b, P.hand ?? col, [0, 0, 0], (P.handD ?? 0.34) * s, hand, po));
    R.shoulders.push(sh);
    R.arms.push(arm);
    R.hands.push(hand);
  });
  return R;
}

// ---------------------------------------------------------------- pedestals
// Round stone dais for humanoids.
export function basePlat(b, accent, r = 1, L = 0) {
  b.p('cyl', STONE_D, [0, 0.14, 0], [r * 2.1, 0.28, r * 2.1]);
  b.p('cyl', STONE, [0, 0.33, 0], [r * 1.92, 0.12, r * 1.92]);
  b.p('cyl', accent, [0, 0.395, 0], [r * 1.6, 0.02, r * 1.6], null, { shadow: false });
  b.p('cyl', STONE, [0, 0.4, 0], [r * 1.36, 0.024, r * 1.36], null, { shadow: false });
  around(8, (a) => b.p('box', STONE_D, [Math.cos(a) * r * 1.0, 0.18, Math.sin(a) * r * 1.0], [0.16, 0.32, 0.2], [0, -a * R2D, 0], { shadow: false }), 0.39);
  if (L >= 3) ring(b, GOLD, [0, 0.29, 0], r * 1.06, null, { thin: true, th: 0.9 });
  return 0.41;
}

// Bolted machine plinth for turrets.
export function baseMech(b, accent, r = 1, L = 0) {
  b.p('hex', IRON_D, [0, 0.16, 0], [r * 2.15, 0.32, r * 2.15], null, { flat: true });
  b.p('hex', accent, [0, 0.33, 0], [r * 2.02, 0.05, r * 2.02], null, { flat: true, shadow: false });
  b.p('hex', 0x5d6474, [0, 0.39, 0], [r * 1.92, 0.1, r * 1.92], null, { flat: true });
  around(6, (a) => {
    b.p('cyl8', 0x9aa3b4, [Math.cos(a) * r * 0.82, 0.45, Math.sin(a) * r * 0.82], [0.11, 0.06, 0.11], null, { shadow: false });
  }, Math.PI / 6);
  around(3, (a) => {
    b.p('box', 0x1f232b, [Math.cos(a) * r * 1.02, 0.17, Math.sin(a) * r * 1.02], [0.5, 0.14, 0.05], [0, -a * R2D + 90, 0], { shadow: false });
  }, 0.5);
  if (L >= 3) ring(b, GOLD, [0, 0.34, 0], r * 1.04, null, { thin: true, th: 0.9 });
  return 0.44;
}

// Rune circle with orbiting pebbles for entities.
export function baseRune(b, accent, r = 1, L = 0) {
  b.p('cyl8', STONE_D, [0, 0.13, 0], [r * 2.1, 0.26, r * 2.1], null, { flat: true });
  b.p('cyl8', STONE, [0, 0.3, 0], [r * 1.88, 0.1, r * 1.88], null, { flat: true });
  b.p('ring', accent, [0, 0.36, 0], r * 1.55, null, { glow: 1.5, shadow: false });
  around(6, (a) => b.p('box', accent, [Math.cos(a) * r * 0.52, 0.36, Math.sin(a) * r * 0.52], [0.06, 0.02, 0.2], [0, -a * R2D, 0], { glow: 1.8, shadow: false }));
  around(3, (a, i) => {
    const p = b.p('oct', STONE, [0, 0.55, 0], [0.18, 0.24, 0.18], null, { flat: true, shadow: false });
    b.a(p, 'orbit', { r: r * 1.12, sp: 0.45, ph: a, amp: 0.08 });
  });
  if (L >= 3) ring(b, GOLD, [0, 0.27, 0], r * 1.05, null, { thin: true, th: 0.9 });
  return 0.36;
}

// Plank deck for support buildings.
export function baseWood(b, accent, r = 1, L = 0) {
  b.p('cyl', STONE_D, [0, 0.1, 0], [r * 2.12, 0.2, r * 2.12]);
  b.p('cyl', WOOD, [0, 0.27, 0], [r * 1.96, 0.14, r * 1.96]);
  for (let i = -2; i <= 2; i++) {
    const x = (i / 2.5) * r * 0.98;
    const len = 2 * Math.sqrt(Math.max(0.01, (r * 0.98) ** 2 - x * x));
    b.p('box', WOOD_D, [x + r * 0.2, 0.345, 0], [0.025, 0.01, len * 0.94], null, { shadow: false });
  }
  ring(b, accent, [0, 0.3, 0], r * 0.99, null, { thin: true, th: 2.2 });
  if (L >= 3) ring(b, GOLD, [0, 0.36, 0], r * 0.99, null, { thin: true, th: 0.9 });
  return 0.35;
}
