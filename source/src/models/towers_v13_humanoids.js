// 1.3 ORB FOLK: Comet Archer, Kunai Shade, Storm Caller (offense) and Bellhammer Paladin,
// Gloom Alchemist, Chainbinder (defense). Floating glossy-orb humanoids; every level adds a visible change.
import { INK, GOLD, WHITE, IRON, IRON_D, STEEL, WOOD, WOOD_D, TAU, R2D, rnd, around, orb, ring, muzzleAt, goldTrim, orbMan, basePlat } from './kit.js';

export const T = {};

// ============================================================ COMET ARCHER (offense)
T.archer = (b, L, raw = L) => {
  const y = basePlat(b, 0x7fb8ff, 0.95, L);
  const BLU = 0x5a7ad8, BLU2 = 0x4a68c0, NAVY = 0x22306a, STAR = L >= 5 ? 0xfff0b0 : 0xbfe0ff, gold = L >= 6;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 0.9, col: BLU, limb: BLU2, foot: NAVY,
    arm: [[-84, 0, 6], [-80, 0, -30]],
    eye: { iris: 0x9ff0ff, lid: BLU2, lidTilt: 6 },
  });
  b.a(R.shoulders[0], 'idleRot', { ax: 'x', amp: 0.5 });
  b.a(R.shoulders[1], 'idleRot', { ax: 'x', amp: 0.5 });
  b.a(R.shoulders[1], 'fireSwing', { ax: 'z', amp: -0.35 });
  // hood + cowl
  b.p('hemi', NAVY, [0, 0.05, -0.08], [0.98, 0.95, 0.98], [-25, 0, 0], { parent: R.head, gloss: true, side: 2 });
  b.p('cone', NAVY, [0, 0.38, -0.32], [0.3, 0.45, 0.3], [-60, 0, 0], { parent: R.head });
  ring(b, NAVY, [0, 0.42, 0], 0.32, R.torso, { thin: true, th: 4 });
  if (L >= 1) for (const sd of [-1, 1]) {
    const pl = b.g([sd * 0.25, 0.42, -0.3], [-30, 0, -sd * 30], R.head);
    b.a(pl, 'swing', { ax: 'x', amp: 0.12, sp: 2, ph: sd });
    b.p('leaf', sd > 0 ? 0xffffff : 0xd8473a, [0, 0.25, 0], [0.18, 0.55, 1], null, { parent: pl });
  }
  // the bow (vertical, bulging forward)
  const bowCol = L >= 5 ? 0xffe8a0 : WOOD;
  const bow = b.g([0, 0, 0.12], null, R.hands[0]);
  b.p('arc', bowCol, [0, 0, 0], [1.7, 1.25, 1.6], [0, 90, 90], { parent: bow, gloss: true, glow: L >= 5 ? 1.3 : 0 });
  b.p('cyl8', 0xe8f4ff, [0, 0, -0.03], [0.02, 1.68, 0.02], null, { parent: bow, glow: 1.4, shadow: false });
  ring(b, GOLD, [0, 0, 0.6], 0.07, bow, { rot: [0, 90, 0], thin: true, th: 3 });
  if (L >= 5) around(4, (a, i) => b.p('star4', 0xffffff, [0, (i - 1.5) * 0.35, 0.55 - Math.abs(i - 1.5) * 0.12], 0.1, null, { parent: bow, glow: 2.6, shadow: false }));
  // nocked arrow(s)
  const muzzles = [];
  const arrow = (dy) => {
    const ar = b.g([0, dy, 0.18], null, bow);
    b.a(ar, 'recoil', { ax: 'z', amp: -0.4 });
    b.p('cyl8', WOOD_D, [0, 0, 0.1], [0.03, 0.9, 0.03], [90, 0, 0], { parent: ar, shadow: false });
    b.p('cone', STAR, [0, 0, 0.6], [0.08, 0.2, 0.08], [90, 0, 0], { parent: ar, glow: 2.4, shadow: false });
    muzzles.push(muzzleAt(ar, [0, 0, 0.7]));
  };
  arrow(0);
  if (L >= 4) arrow(0.18);
  if (L >= 6) arrow(-0.18);
  // quiver on the back
  const qv = b.g([0.18, 0.15, -0.42], [15, 0, -20], R.torso);
  b.p('cyl', 0x8a5a34, [0, 0, 0], [0.26, 0.7, 0.26], null, { parent: qv });
  ring(b, GOLD, [0, 0.3, 0], 0.14, qv, { thin: true, th: 3 });
  for (let k = 0; k < 4; k++) b.p('cone', STAR, [(k - 1.5) * 0.06, 0.46, (k % 2) * 0.05], [0.06, 0.14, 0.06], null, { parent: qv, glow: L >= 3 ? 2.4 : 1.2, shadow: false });
  if (L >= 3) {
    const tr = b.g([0, 0.6, 0], null, qv);
    b.a(tr, 'float', { amp: 0.06, sp: 3 });
    for (let k = 0; k < 3; k++) b.p('sphere', 0xbfe0ff, [0, 0.12 + k * 0.14, -0.06 * k], 0.09 - k * 0.02, null, { parent: tr, glow: 2, shadow: false });
  }
  if (L >= 2) {
    b.p('cyl', GOLD, [0.15, 0.06, 0.38], [0.2, 0.05, 0.2], [90, 0, 0], { parent: R.head, shadow: false });
    b.p('cyl', 0x9ff6ff, [0.15, 0.06, 0.4], [0.16, 0.02, 0.16], [90, 0, 0], { parent: R.head, glow: 1.4, opacity: 0.6, shadow: false });
  }
  const cape = b.g([0, 2.0 * 0.9, -0.36], [10, 0, 0], R.up);
  b.a(cape, 'swing', { ax: 'x', amp: 0.1, sp: 1.8 });
  b.p('box', NAVY, [0, -0.5, 0], [0.62, 1.0, 0.04], null, { parent: cape });
  if (raw >= 6) {
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.28, 1.95 * 0.9, -0.38], null, R.up);
      b.a(w, 'flap', { ax: 'z', amp: 0.1, sp: 1.6, ph: sd > 0 ? 0 : Math.PI });
      for (let k = 0; k < 4; k++) b.p('leaf', k % 2 ? 0xbfe0ff : 0xffffff, [sd * (0.35 + k * 0.12), 0.1 - k * 0.12, 0], [0.22, 0.75 - k * 0.1, 1], [0, 0, sd * (-70 + k * 14)], { parent: w, glow: k === 0 ? 1.4 : 0, shadow: false });
    }
    const fl = b.g([0, y + 3.0, 0]);
    b.a(fl, 'spin', { sp: 1.1 });
    const bird = b.g([1.5, 0, 0], [0, 180, 0], fl);
    b.a(bird, 'bob', { amp: 0.15, sp: 2.4 });
    b.p('sphere', 0xbfe0ff, [0, 0, 0], [0.22, 0.2, 0.42], null, { parent: bird, glow: 1.8, shadow: false });
    b.p('cone', 0xffd24a, [0, 0, 0.28], [0.08, 0.16, 0.08], [90, 0, 0], { parent: bird, shadow: false });
    for (const sd of [-1, 1]) {
      const fw = b.g([sd * 0.12, 0.05, 0], null, bird);
      b.a(fw, 'flap', { ax: 'z', amp: 0.5, sp: 7, ph: sd > 0 ? 0 : Math.PI });
      b.p('leaf', 0xe8f6ff, [sd * 0.35, 0, 0], [0.25, 0.7, 1], [0, 0, sd * -90], { parent: fw, glow: 1.6, shadow: false });
    }
  }
  if (gold) {
    b.p('box', GOLD, [0, -1.0, 0.01], [0.64, 0.06, 0.05], null, { parent: cape, shadow: false });
    const cr = b.g([0, 0.62, 0], null, R.head);
    b.a(cr, 'spin', { sp: 1.2 });
    around(5, (a) => b.p('star4', GOLD, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], 0.16, null, { parent: cr, glow: 2 }));
    for (let i = 0; i < 3; i++) {
      const c = b.p('sphere', 0xffe8a0, [0, y + 2.4, 0], 0.14, null, { glow: 2.6, shadow: false });
      b.a(c, 'orbit', { r: 1.2, sp: 1.6, ph: i * 2.1, amp: 0.3 });
    }
  }
  return { yaw, muzzles };
};

// ============================================================ KUNAI SHADE (offense)
T.kunai = (b, L) => {
  const y = basePlat(b, 0x6a5ad8, 0.9, L);
  const NIN = 0x2e2c4e, NIN2 = 0x3c3a64, RED = 0xd8344a, BLADE = L >= 3 ? 0x8cff6a : 0xd8d0ff, gold = L >= 6;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 0.86, col: NIN, limb: NIN2, foot: 0x1a1a2e,
    arm: [[-30, 0, -55], [-95, 0, -20]],
    eye: { iris: 0xff5a8a, irisGlow: 1.6, lid: 0xd8344a, lidTilt: 24, lidY: 0.42, pos: [0, 0.06, 0.3] },
  });
  b.a(R.root, 'hop', { amp: 0.14, r: 3.4, dur: 0.4 });
  b.a(R.up, 'fidget', { ax: 'y', amp: 0.5, r: rnd(5, 7), dur: 0.5, idle: true });
  b.a(R.shoulders[1], 'fireSwing', { ax: 'x', amp: -1.1 });
  b.a(R.shoulders[0], 'fireSwing', { ax: 'z', amp: 0.6 });
  // face wrap (covers the lower face, eyes stay visible) + headband tails
  b.p('hemi', 0x1a1a2e, [0, -0.1, 0.03], [0.8, 0.4, 0.8], [180, 0, 0], { parent: R.head, gloss: true });
  ring(b, RED, [0, 0.24, 0], 0.38, R.head, { thin: true, th: 3 });
  let tl = b.g([0, 0.2, -0.38], null, R.head);
  for (let k = 0; k < 3; k++) {
    tl = b.g([0, k ? -0.05 : 0, k ? -0.18 : 0], null, tl);
    b.a(tl, 'swing', { ax: 'x', amp: 0.35, sp: 6, ph: k });
    for (const sd of [-1, 1]) b.p('box', RED, [sd * 0.06, 0, -0.09], [0.05, 0.03, 0.2], [0, sd * 12, 0], { parent: tl, shadow: false });
  }
  // scarf
  const sc = b.g([0, 0.38, -0.25], null, R.torso);
  b.a(sc, 'swing', { ax: 'x', amp: 0.3, sp: 3 });
  const sl = L >= 1 ? 1.4 : 0.9;
  b.p('box', RED, [0, -0.1, -0.35 * sl], [0.22, 0.04, 0.7 * sl], [-20, 0, 0], { parent: sc });
  if (L >= 1) for (let i = 0; i < 2; i++) {
    const p = b.p('sphere', 0x6a6880, [0, -0.3, -0.8 - i * 0.25], 0.16 - i * 0.04, null, { parent: sc, soft: true, opacity: 0.6, shadow: false });
    b.a(p, 'pulse', { amp: 0.3, sp: 2 + i });
  }
  // kunai in both hands
  const muzzles = [];
  R.hands.forEach((hd, i) => {
    const kn = b.g([0, 0, 0.15], [i ? 0 : -20, 0, 0], hd);
    b.p('blade', BLADE, [0, 0, 0.3], [0.32, 0.55, 1.2], [90, 0, 0], { parent: kn, gloss: true, glow: L >= 3 ? 1.3 : 0 });
    b.p('cyl8', 0x1a1a2e, [0, 0, 0.02], [0.05, 0.18, 0.05], [90, 0, 0], { parent: kn, shadow: false });
    ring(b, STEEL, [0, 0, -0.1], 0.06, kn, { rot: [0, 0, 0], thin: true, th: 4 });
    muzzles.push(muzzleAt(kn, [0, 0, 0.55]));
  });
  // shuriken on the back
  const sh = b.g([0, 0.1, -0.42], null, R.torso);
  b.a(sh, 'spin', { ax: 'z', sp: 1.5 });
  b.p('star4', STEEL, [0, 0, 0], [0.45, 0.45, 0.5], null, { parent: sh, gloss: true });
  if (L >= 2) for (let k = 0; k < 3; k++) b.p('blade', STEEL, [0.33, 0.62 - k * 0.06, 0.15 + k * 0.05], [0.16, 0.36, 1], [0, 0, -15 - k * 10], { parent: R.up, gloss: true, shadow: false });
  if (L >= 4) for (const sd of [-1, 1]) {
    const cl = b.g([sd * 1.0, 0.1, -0.35], null, yaw);
    b.a(cl, 'float', { amp: 0.1, sp: 1.8, ph: sd });
    orb(b, 0x6a5ad8, [0, 1.25, 0], [0.55, 0.5, 0.45], cl, { opacity: 0.35, glow: 1.2 });
    orb(b, 0x6a5ad8, [0, 1.85, 0], 0.55, cl, { opacity: 0.35, glow: 1.2 });
    for (const ex of [-1, 1]) b.p('sphere', 0xff5a8a, [ex * 0.1, 1.88, 0.25], 0.06, null, { parent: cl, glow: 2.6, shadow: false });
  }
  if (L >= 5) {
    const mb = b.g([0, 0.2, -0.5], [0, 0, 30], R.torso);
    b.a(mb, 'swing', { ax: 'z', amp: 0.08, sp: 1.4 });
    b.p('arc', 0xdff0ff, [0, 0.3, 0], [1.1, 1.1, 1.6], [0, 0, 0], { parent: mb, glow: 1.8 });
  }
  if (gold) {
    for (const sd of [-1, 1]) b.p('cone', GOLD, [sd * 0.22, 0.48, 0.05], [0.09, 0.3, 0.09], [10, 0, -sd * 25], { parent: R.head, gloss: true, glow: 1.2 });
    const au = b.p('ring', 0x9a5aff, [0, 0.45, 0], 1.6, null, { parent: R.root, glow: 1.6, shadow: false });
    b.a(au, 'pulse', { amp: 0.08, sp: 2 });
  }
  return { yaw, muzzles };
};

// ============================================================ STORM CALLER (offense)
T.storm = (b, L) => {
  const y = basePlat(b, 0x4fa8ff, 1.0, L);
  const SLATE = 0x6a84c0, SLATE2 = 0x4a62a0, CLOAK = 0x26345e, CLOUD = 0x8a94a8, gold = L >= 6;
  const yaw = b.g([0, y + 0.25, 0]);
  b.a(yaw, 'bob', { amp: 0.12, sp: 1.4 });
  const R = orbMan(b, yaw, {
    s: 0.9, col: SLATE, limb: SLATE2, foot: 0x1a2440,
    arm: [[-150, 0, 25], [-30, 0, -18]],
    eye: { iris: 0xcfe8ff, irisGlow: 1.4, lid: SLATE2, lidTilt: -6 },
  });
  b.a(R.shoulders[0], 'fireSwing', { ax: 'x', amp: -0.4 });
  b.a(R.shoulders[0], 'swing', { ax: 'z', amp: 0.08, sp: 1.6 });
  // wide rain hat
  const hat = b.g([0, 0.32, -0.02], [-6, 0, 0], R.head);
  b.a(hat, 'swing', { ax: 'z', amp: 0.06, sp: 1.3 });
  b.p('cyl', CLOAK, [0, 0, 0], [1.35, 0.05, 1.35], null, { parent: hat });
  b.p('frustum', CLOAK, [0, 0.22, 0], [0.62, 0.42, 0.62], null, { parent: hat });
  b.p('box', 0xffe066, [0.18, 0.24, 0.29], [0.05, 0.18, 0.02], [0, 0, 25], { parent: hat, glow: 2.4, shadow: false });
  b.p('box', 0xffe066, [0.13, 0.12, 0.3], [0.05, 0.14, 0.02], [0, 0, -25], { parent: hat, glow: 2.4, shadow: false });
  // personal storm cloud
  const cs = L >= 2 ? 1.3 : 1;
  const cloud = b.g([0.35, 3.55, 0.1], null, yaw);
  b.a(cloud, 'float', { amp: 0.1, sp: 1.1 });
  around(6, (a, i) => b.p('ico1', i % 2 ? CLOUD : 0x9aa4b8, [Math.cos(a) * 0.45 * cs, (i % 2) * 0.12, Math.sin(a) * 0.3 * cs], (0.5 + (i % 3) * 0.12) * cs, null, { parent: cloud, soft: true }));
  b.p('ico1', 0xa8b2c8, [0, 0.2, 0], 0.75 * cs, null, { parent: cloud, soft: true });
  for (let k = 0; k < 2; k++) {
    const bolt = b.g([(k - 0.5) * 0.4 * cs, -0.45, 0], null, cloud);
    b.a(bolt, 'blink', { r: 0.7 + k * 0.4 });
    b.p('box', 0xfff6a0, [0, -0.1, 0], [0.05, 0.3, 0.03], [0, 0, 25], { parent: bolt, glow: 3, shadow: false });
    b.p('box', 0xfff6a0, [0.06, -0.32, 0], [0.05, 0.25, 0.03], [0, 0, -25], { parent: bolt, glow: 3, shadow: false });
  }
  for (let k = 0; k < 4; k++) {
    const drop = b.p('box', 0x9fd8ff, [(k - 1.5) * 0.25 * cs, -0.5, (k % 2) * 0.15], [0.02, 0.18, 0.02], null, { parent: cloud, glow: 1.6, shadow: false });
    b.a(drop, 'hop', { amp: -0.8, r: 0.8, dur: 0.7, ph: k * 0.2 });
  }
  if (L >= 5) {
    const eyeR = b.g([0, -0.2, 0], [90, 0, 0], cloud);
    b.a(eyeR, 'spin', { ax: 'z', sp: 3 });
    ring(b, 0xcfe8ff, [0, 0, 0], 0.4 * cs, eyeR, { rot: [0, 0, 0], thin: true, th: 2, glow: 2 });
    b.p('sphere', 0xcfe8ff, [0, -0.25, 0], 0.16, null, { parent: cloud, glow: 3, shadow: false });
  }
  // conductor staff
  const st = b.g([0, 0, 0.1], null, R.hands[1]);
  b.p('cyl8', 0x5a3a22, [0, 0.45, 0], [0.07, 2.1, 0.07], null, { parent: st });
  const coilN = L >= 3 ? 4 : 2;
  for (let k = 0; k < coilN; k++) ring(b, 0xc9733b, [0, 1.15 + k * 0.1, 0], 0.09, st, { thin: true, th: 4, glow: L >= 3 ? 1.4 : 0 });
  const tip = b.p('sphere', 0xcfe8ff, [0, 1.62, 0], 0.18, null, { parent: st, glow: 3 });
  b.a(tip, 'pulse', { amp: 0.25, sp: 6 });
  // cloak
  const cape = b.g([0, 2.0 * 0.9, -0.36], [10, 0, 0], R.up);
  b.a(cape, 'swing', { ax: 'x', amp: 0.12, sp: 1.6 });
  b.p('cone', CLOAK, [0, -0.7, 0], [L >= 1 ? 1.3 : 1.0, 1.5, 0.3], null, { parent: cape });
  if (L >= 1) for (let k = 0; k < 4; k++) b.p('sphere', 0x9fd8ff, [(k - 1.5) * 0.2, -0.4 - (k % 2) * 0.5, -0.1], 0.05, null, { parent: cape, glow: 2, shadow: false });
  if (L >= 4) for (let i = 0; i < 2; i++) {
    const mc = b.g([0, y + 3.4, 0]);
    b.a(mc, 'spin', { sp: i ? -0.7 : 0.9 });
    const c2 = b.g([1.5, 0, 0], null, mc);
    b.a(c2, 'bob', { amp: 0.15, sp: 1.6, ph: i });
    around(4, (a) => b.p('ico1', CLOUD, [Math.cos(a) * 0.22, 0, Math.sin(a) * 0.18], 0.42, null, { parent: c2, soft: true }));
    b.p('box', 0xfff6a0, [0, -0.3, 0], [0.04, 0.25, 0.03], [0, 0, 20], { parent: c2, glow: 2.6, shadow: false });
  }
  if (gold) {
    const cr = b.g([0, 0.62, 0], null, hat);
    b.a(cr, 'spin', { sp: 1.4 });
    around(6, (a) => b.p('box', 0xfff6a0, [Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.3], [0.05, 0.3, 0.03], [0, -a * R2D, 20], { parent: cr, glow: 2.6 }));
    ring(b, GOLD, [0, 0.2, 0], 0.4, R.torso, { thin: true, th: 4 });
  }
  return { yaw, muzzles: [muzzleAt(cloud, [0, -0.5, 0])] };
};

// ============================================================ BELLHAMMER PALADIN (defense)
T.paladin = (b, L, raw = L) => {
  const y = basePlat(b, 0xffd24a, 1.15, L);
  const SIL = 0xd8dce8, SIL2 = 0xb4b8c8, BLUE = 0x2f5fb8, BRONZE = 0xd9a441, gold = L >= 5;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 1.0, bulk: 1.12, col: gold ? 0xf2d78a : SIL, limb: SIL2, foot: 0x7a7e90, chest: gold ? GOLD : SIL, hand: gold ? GOLD : SIL2,
    arm: [[-35, 0, -10], [-160, 0, 18]],
    eye: { iris: 0x5ab0ff, lid: SIL2, lidTilt: 18 },
  });
  b.a(R.shoulders[1], 'fireSwing', { ax: 'x', amp: 2.3 });
  b.a(R.shoulders[1], 'idleRot', { ax: 'x', amp: 0.5 });
  b.a(R.up, 'breathe', { amp: 0.02, sp: 1.2 });
  // open-faced helm with plume
  b.p('hemi', SIL2, [0, 0.12, -0.02], [0.95, 0.62, 0.95], null, { parent: R.head, gloss: true });
  for (const sd of [-1, 1]) b.p('box', SIL2, [sd * 0.4, -0.08, 0.05], [0.08, 0.36, 0.32], null, { parent: R.head, gloss: true });
  b.p('box', SIL2, [0, 0.3, 0.38], [0.08, 0.22, 0.08], null, { parent: R.head, gloss: true });
  const plume = b.g([0, 0.45, -0.05], null, R.head);
  b.a(plume, 'swing', { ax: 'x', amp: 0.12, sp: 1.6 });
  b.p('leaf', 0xd8344a, [0, 0.15, -0.2], [0.3, 0.75, 2], [-70, 0, 0], { parent: plume });
  // tabard with a gold cross
  b.p('box', BLUE, [0, -0.05, 0.36], [0.5, 0.65, 0.04], null, { parent: R.torso });
  b.p('box', GOLD, [0, 0.0, 0.39], [0.08, 0.42, 0.02], null, { parent: R.torso, glow: 1.2, shadow: false });
  b.p('box', GOLD, [0, 0.08, 0.39], [0.3, 0.08, 0.02], null, { parent: R.torso, glow: 1.2, shadow: false });
  ring(b, 0x6a4a2a, [0, 1.14, 0], 0.32, R.up, { thin: true, th: 5 });
  // the bell hammer
  const hm = b.g([0, 0, 0], null, R.hands[1]);
  b.p('cyl8', 0x5a3a22, [0, 0.55, 0], [0.08, 1.35, 0.08], null, { parent: hm });
  const bs = L >= 2 ? 1.25 : 1;
  const bell = b.g([0, 1.35, 0], [0, 0, 90], hm);
  b.p('bell', BRONZE, [0, 0, 0], [0.6 * bs, 0.7 * bs, 0.6 * bs], null, { parent: bell, gloss: true, side: 2 });
  b.p('cyl', BRONZE, [0, -0.06, 0], [0.62 * bs, 0.06, 0.62 * bs], null, { parent: bell, gloss: true });
  b.p('sphere', 0x8a5a34, [0, -0.2 * bs, 0], 0.14 * bs, null, { parent: bell, shadow: false });
  if (L >= 2) around(4, (a) => b.p('box', 0xffe066, [Math.cos(a) * 0.3 * bs, 0.1, Math.sin(a) * 0.3 * bs], [0.06, 0.12, 0.02], [0, -a * R2D + 90, 0], { parent: bell, glow: 2.4, shadow: false }));
  // shield
  const sh = b.g([0.05, -0.1, 0.32], null, R.hands[0]);
  const tall = L >= 3 ? 1.45 : 1;
  b.p('box', SIL, [0, 0, 0], [0.75, 0.8 * tall, 0.1], null, { parent: sh, gloss: true });
  b.p('cone', SIL, [0, -0.4 * tall - 0.18, 0], [0.75, 0.38, 0.1], [180, 0, 0], { parent: sh, gloss: true });
  b.p('box', BLUE, [0, 0, 0.06], [0.6, 0.65 * tall, 0.02], null, { parent: sh, shadow: false });
  b.p('bell', GOLD, [0, 0.05, 0.09], [0.24, 0.28, 0.08], [-90, 0, 0], { parent: sh, glow: 1.2, shadow: false });
  ring(b, GOLD, [0, 0, 0.07], 0.38, sh, { rot: [0, 0, 0], thin: true, th: 2 });
  if (L >= 1) R.shoulders.forEach((s, i) => {
    const sd = i ? 1 : -1;
    const p = b.g([sd * 0.08, 0.22, 0], [0, 0, -sd * 18], s);
    b.a(p, 'float', { amp: 0.03, sp: 1.8 });
    b.p('hemi', gold ? GOLD : SIL2, [0, 0, 0], [0.62, 0.36, 0.6], null, { parent: p, gloss: true });
    b.p('sphere', GOLD, [0, 0.18, 0.18], 0.07, null, { parent: p, shadow: false });
  });
  if (L >= 4) {
    const halo = b.g([0, 0.2, -0.42], null, R.head);
    b.a(halo, 'spin', { ax: 'z', sp: 0.6 });
    ring(b, 0xfff0b0, [0, 0, 0], 0.55, halo, { rot: [0, 0, 0], thin: true, th: 2, glow: 2 });
    around(6, (a) => b.p('box', 0xfff0b0, [Math.cos(a) * 0.66, Math.sin(a) * 0.66, 0], [0.04, 0.16, 0.02], [0, 0, a * R2D + 90], { parent: halo, glow: 2.2, shadow: false }));
  }
  if (raw >= 6) {
    b.p('sphere', 0xfff0b0, [0, 0.1, 0], 0.45 * bs, null, { parent: bell, glow: 1.6, opacity: 0.35, shadow: false });
    const rn = b.g([0, 0, 0], null, bell);
    b.a(rn, 'spin', { ax: 'y', sp: 2.4 });
    around(4, (a) => b.p('star4', 0xfff6d8, [Math.cos(a) * 0.62 * bs, 0, Math.sin(a) * 0.62 * bs], 0.12, null, { parent: rn, glow: 2.6, shadow: false }));
    ring(b, 0xfff0b0, [0, 0, 0], 0.62 * bs, rn, { rot: [90, 0, 0], thin: true, th: 2, glow: 2 });
  }
  if (L >= 6) {
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.3, 2.0, -0.4], null, R.up);
      b.a(w, 'flap', { ax: 'z', amp: 0.12, sp: 1.4, ph: sd > 0 ? 0 : Math.PI });
      for (let k = 0; k < 3; k++) b.p('leaf', 0xfff6d8, [sd * (0.5 + k * 0.06), 0.25 - k * 0.22, -k * 0.05], [0.42, 1.0 - k * 0.2, 1.2], [0, 0, sd * (-60 + k * 25)], { parent: w, glow: 1.6, shadow: false });
    }
    const cape = b.g([0, 1.95, -0.4], [8, 0, 0], R.up);
    b.a(cape, 'swing', { ax: 'x', amp: 0.1, sp: 1.6 });
    b.p('box', BLUE, [0, -0.6, 0], [0.8, 1.2, 0.05], null, { parent: cape });
    b.p('box', GOLD, [0, -1.2, 0.01], [0.82, 0.07, 0.06], null, { parent: cape, shadow: false });
    goldTrim(b, 0.06, 1.12);
  }
  return { yaw, muzzles: [muzzleAt(bell, [0, 0, 0])] };
};

// ============================================================ GLOOM ALCHEMIST (defense)
T.alchemist = (b, L) => {
  const y = basePlat(b, 0x6adf5a, 0.95, L);
  const COAT = 0x6a4a9a, COAT2 = 0x4e3a7a, BRASS = 0xd9a441, BREW = 0x8cff6a, gold = L >= 6;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 0.9, col: 0x9a82c8, limb: COAT2, foot: 0x2a2040, chest: COAT,
    arm: [[-65, 0, -15], [-120, 0, 15]],
    eye: { iris: BREW, irisGlow: 1.1, lid: 0x7a62a8, lidTilt: -10 },
  });
  b.a(R.shoulders[1], 'fireSwing', { ax: 'x', amp: -1.2 });
  b.a(R.shoulders[0], 'fidget', { ax: 'x', amp: -0.6, r: rnd(4, 6), dur: 0.8, idle: true });
  // goggles on the forehead
  const gs = L >= 1 ? 1.3 : 1;
  for (const sd of [-1, 1]) {
    b.p('cyl', BRASS, [sd * 0.15, 0.3, 0.3], [0.2 * gs, 0.1, 0.2 * gs], [70, 0, 0], { parent: R.head, gloss: true });
    b.p('cyl', BREW, [sd * 0.15, 0.32, 0.35], [0.14 * gs, 0.02, 0.14 * gs], [70, 0, 0], { parent: R.head, glow: 1.6, opacity: 0.8, shadow: false });
  }
  ring(b, 0x5a3a22, [0, 0.28, 0], 0.41, R.head, { thin: true, th: 4 });
  // long coat + belt of vials
  b.p('frustum', COAT, [0, 0.72, 0], [0.95, 0.5, 0.85], null, { parent: R.up });
  b.p('frustum', COAT2, [0, 0.5, 0], [1.05, 0.06, 0.95], null, { parent: R.up, shadow: false });
  ring(b, 0x5a3a22, [0, 1.14 * 0.9, 0], 0.31, R.up, { thin: true, th: 6 });
  const vials = [0x8cff6a, 0xff6a8a, 0x6ac8ff, 0xffd24a, 0xb98cff];
  around(L >= 2 ? 5 : 3, (a, i) => b.p('capsule', vials[i % 5], [Math.cos(a) * 0.33, 1.0, Math.sin(a) * 0.3 + 0.02], [0.08, 0.1, 0.08], null, { parent: R.up, glow: 1.6, shadow: false }), -0.6);
  // alembic backpack with bubbling flask
  const bp = b.g([0, 0.05, -0.48], null, R.torso);
  b.p('sphere', BRASS, [0, 0, 0], [0.45, 0.55, 0.35], null, { parent: bp, gloss: true });
  b.p('arc', BRASS, [0, 0.35, 0.1], [0.4, 0.5, 1], [0, 90, 0], { parent: bp, shadow: false });
  const fl = b.p('sphere', BREW, [0.3, 0.45, 0], 0.26, null, { parent: bp, glow: 1.8, opacity: 0.85 });
  b.a(fl, 'pulse', { amp: 0.08, sp: 4 });
  for (let k = 0; k < 3; k++) {
    const bb = b.p('sphere', 0xdfffd0, [0.3 + (k - 1) * 0.05, 0.55, 0], 0.05, null, { parent: bp, glow: 2, shadow: false });
    b.a(bb, 'hop', { amp: 0.5, r: 0.9, dur: 0.8, ph: k * 0.3 });
  }
  // flasks in hand(s)
  const muzzles = [];
  const flask = (hd, col) => {
    const f = b.g([0, 0.12, 0.08], null, hd);
    b.p('sphere', col, [0, 0.08, 0], 0.26, null, { parent: f, glow: 1.8, opacity: 0.9 });
    b.p('cyl8', 0xe8e4dc, [0, 0.27, 0], [0.08, 0.16, 0.08], null, { parent: f, shadow: false });
    b.p('cyl8', 0x8a5a34, [0, 0.37, 0], [0.09, 0.05, 0.09], null, { parent: f, shadow: false });
    muzzles.push(muzzleAt(f, [0, 0.1, 0]));
  };
  flask(R.hands[1], BREW);
  if (L >= 3) flask(R.hands[0], 0xff6a8a);
  if (L >= 4) for (let i = 0; i < 4; i++) {
    const bub = b.p('sphere', BREW, [0, y + 1.6, 0], 0.12, null, { glow: 1.8, opacity: 0.7, shadow: false });
    b.a(bub, 'orbit', { r: 1.0, sp: 1.4, ph: i * 1.57, amp: 0.4 });
  }
  if (L >= 5) {
    const cau = b.g([-1.0, 0.55, 0.3], null, yaw);
    b.a(cau, 'float', { amp: 0.1, sp: 1.4 });
    b.p('sphere', 0x3a3a42, [0, 0, 0], [0.75, 0.55, 0.75], null, { parent: cau, gloss: true });
    b.p('cyl', BREW, [0, 0.2, 0], [0.6, 0.02, 0.6], null, { parent: cau, glow: 2, shadow: false });
    for (let k = 0; k < 3; k++) {
      const bb = b.p('hemi', 0xdfffd0, [Math.cos(k * 2) * 0.15, 0.2, Math.sin(k * 2) * 0.15], 0.1, null, { parent: cau, glow: 1.8, shadow: false });
      b.a(bb, 'pulse', { amp: 0.5, sp: 3 + k });
    }
    const sm = b.p('sphere', 0x6adf5a, [0, 0.55, 0], 0.2, null, { parent: cau, soft: true, opacity: 0.5, shadow: false });
    b.a(sm, 'float', { amp: 0.12, sp: 2 });
  }
  if (gold) {
    const st = b.p('oct', 0xff2a4a, [0, y + 3.3, 0], [0.26, 0.38, 0.26], null, { glow: 2.6 });
    b.a(st, 'spin', { sp: 2 });
    b.a(st, 'bob', { amp: 0.15, sp: 1.6 });
    ring(b, GOLD, [0, 0.2, 0], 0.42, R.torso, { thin: true, th: 4 });
    goldTrim(b, 0.06, 0.95);
  }
  return { yaw, muzzles };
};

// ============================================================ CHAINBINDER (defense)
T.binder = (b, L) => {
  const y = basePlat(b, 0x9a8cff, 1.05, L);
  const ROBE = 0x3a3450, ROBE2 = 0x2a2440, CHAIN = L >= 3 ? 0xb8a8ff : 0x8a93a4, SPEC = 0xb8a8ff, gold = L >= 6;
  const yaw = b.g([0, y + 0.15, 0]);
  b.a(yaw, 'bob', { amp: 0.08, sp: 1.2 });
  const R = orbMan(b, yaw, {
    s: 0.95, col: 0x5a5478, limb: ROBE, foot: ROBE2, chest: ROBE,
    arm: [[-70, 0, -30], [-85, 0, 30]],
    eye: { iris: SPEC, irisGlow: 1.6, lid: ROBE, lidTilt: 10, lidY: 0.25 },
  });
  b.a(R.shoulders[1], 'fireSwing', { ax: 'x', amp: -1.0 });
  // deep hood + mantle
  b.p('hemi', ROBE2, [0, 0.02, -0.1], [1.0, 1.05, 1.0], [-35, 0, 0], { parent: R.head, gloss: true, side: 2 });
  b.p('cone', ROBE, [0, 0.4, -0.05], [1.05, 0.5, 0.95], null, { parent: R.torso });
  b.p('frustum', ROBE2, [0, 0.68, 0], [1.0, 0.6, 0.95], null, { parent: R.up });
  // manacles and hanging chains on the wrists
  R.hands.forEach((hd, i) => {
    ring(b, L >= 1 ? 0x5a6272 : STEEL, [0, 0.1, 0], L >= 1 ? 0.22 : 0.18, hd, { thin: true, th: 7, gloss: true });
    let p = b.g([0, -0.1, 0], null, hd);
    b.a(p, 'swing', { ax: 'x', amp: 0.3, sp: 2.4, ph: i });
    for (let k = 0; k < 4; k++) b.p('torusThin', CHAIN, [0, -0.1 - k * 0.12, 0], [0.12, 0.16, 0.12], [0, k % 2 ? 90 : 0, 0], { parent: p, glow: L >= 3 ? 1.4 : 0, gloss: true, shadow: false });
    if (L >= 1) b.p('dod', 0x3a3a42, [0, -0.62, 0], 0.18, null, { parent: p, flat: true, shadow: false });
  });
  // lantern in the left hand
  const lt = b.g([0, -0.2, 0.15], null, R.hands[0]);
  b.a(lt, 'swing', { ax: 'z', amp: 0.18, sp: 1.8 });
  const ls = L >= 4 ? 1.3 : 1;
  b.p('box', IRON_D, [0, -0.25, 0], [0.26 * ls, 0.04, 0.26 * ls], null, { parent: lt });
  b.p('box', IRON_D, [0, -0.6, 0], [0.26 * ls, 0.04, 0.26 * ls], null, { parent: lt });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.p('box', IRON_D, [sx * 0.11 * ls, -0.42, sz * 0.11 * ls], [0.03, 0.36, 0.03], null, { parent: lt, shadow: false });
  const fl = b.p('sphere', L >= 4 ? 0xd8c8ff : 0x9a8cff, [0, -0.42, 0], 0.17 * ls, null, { parent: lt, glow: 3 });
  b.a(fl, 'pulse', { amp: 0.15, sp: 3 });
  // spectral chain rings orbiting the warden
  const nr = L >= 2 ? 2 : 1;
  for (let k = 0; k < nr; k++) {
    const rg = b.g([0, y + 1.7 + k * 0.4, 0], [70 + k * 30, k * 60, 0]);
    b.a(rg, 'spin', { ax: 'z', sp: k ? -1.1 : 0.9 });
    around(14, (a, i) => b.p('torusThin', CHAIN, [Math.cos(a) * (1.25 + k * 0.2), Math.sin(a) * (1.25 + k * 0.2), 0], [0.18, 0.26, 0.18], [0, i % 2 ? 90 : 0, a * R2D], { parent: rg, glow: L >= 3 ? 1.6 : 0, gloss: true, shadow: false }));
  }
  if (L >= 5) for (let i = 0; i < 3; i++) {
    const sh = b.g([0, y + 2.2, 0]);
    b.a(sh, 'spin', { sp: 0.7 + i * 0.2 });
    const s2 = b.g([1.3, (i - 1) * 0.4, 0], null, sh);
    b.a(s2, 'bob', { amp: 0.12, sp: 2, ph: i });
    ring(b, 0x6a6a80, [0, 0, 0], 0.18, s2, { rot: [0, 0, 0], thin: true, th: 6, gloss: true });
    b.p('sphere', SPEC, [0, 0, 0], 0.12, null, { parent: s2, glow: 2.6, shadow: false });
  }
  if (gold) {
    const cr = b.g([0, 0.58, -0.05], null, R.head);
    b.a(cr, 'spin', { sp: 0.8 });
    around(8, (a, i) => b.p('torusThin', GOLD, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0.12, 0.16, 0.12], [0, -a * R2D + (i % 2 ? 90 : 0), 0], { parent: cr, glow: 1.4, shadow: false }));
    const cape = b.g([0, 1.95, -0.42], [8, 0, 0], R.up);
    b.a(cape, 'swing', { ax: 'x', amp: 0.1, sp: 1.6 });
    b.p('box', 0x4a2a6a, [0, -0.62, 0], [0.85, 1.25, 0.05], null, { parent: cape });
    b.p('box', GOLD, [0, -1.25, 0.01], [0.87, 0.07, 0.06], null, { parent: cape, shadow: false });
    goldTrim(b, 0.06, 1.05);
  }
  return { yaw, muzzles: [muzzleAt(R.hands[1], [0, 0, 0.2])] };
};
