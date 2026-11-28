// OFFENSE tower models (v1.1). Humanoids: Pellet Trooper, Prism Lancer, Blade Dancer, Starfall Sage.
// Turrets: Boomstack Cannon, Railspire, Mortar Dome. Entities: Shard Halo, Volt Jelly.
import { INK, GOLD, WHITE, IRON, IRON_D, STEEL, WOOD, TAU, R2D, rnd, around, orb, ring, muzzleAt, goldTrim, eyes, slitEyes, orbMan, basePlat, baseMech, baseRune } from './kit.js';

export const T = {};

// ============================================================ PELLET TROOPER (humanoid)
T.pellet = (b, L) => {
  const y = basePlat(b, 0x3a8dde, 0.9, L);
  const BL = 0x6a9cf6, BL2 = 0x4d82e2, NAVY = 0x2a4a86, GUN = 0x3b4250, GM = 0x707a8c, STEELH = 0x8c99b0;
  const gold = L >= 7;
  const yaw = b.g([0, y, 0]);
  const dual = L >= 5;
  const R = orbMan(b, yaw, {
    s: 0.9, col: BL, limb: BL2, foot: NAVY,
    arm: [dual ? [-82, 0, 4] : [8, 0, -12], [-82, 0, -4]],
    eye: { iris: 0x41c8ff, lid: L >= 3 ? BL2 : undefined, lidTilt: 8 },
  });
  const muzzles = [];
  const gun = (i) => {
    const g = b.g([0, 0.03, 0.08], null, R.hands[i]);
    b.a(g, 'recoil', { ax: 'z', amp: 0.16 });
    if (L >= 6) {
      b.p('cyl', GUN, [0, 0, 0.28], [0.36, 0.5, 0.36], [90, 0, 0], { parent: g });
      ring(b, gold ? GOLD : NAVY, [0, 0, 0.5], 0.19, g, { rot: [0, 0, 0], th: 1.2 });
      b.p('box', NAVY, [0, -0.27, 0.22], [0.22, 0.2, 0.36], null, { parent: g });
      b.p('box', 0xe0b040, [0, -0.16, 0.22], [0.16, 0.04, 0.3], null, { parent: g, shadow: false });
      const bar = b.g([0, 0, 0.6], null, g);
      b.a(bar, 'fireSpin', { ax: 'z', sp: 1 });
      around(6, (a) => b.p('cyl8', GM, [Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0.26], [0.06, 0.56, 0.06], [90, 0, 0], { parent: bar, shadow: false }));
      b.p('cyl', GUN, [0, 0, 0.5], [0.27, 0.05, 0.27], [90, 0, 0], { parent: bar, shadow: false });
      muzzles.push(muzzleAt(g, [0, 0, 1.14]));
    } else {
      b.p('box', GUN, [0, 0.03, 0.3], [0.15, 0.2, 0.66], null, { parent: g });
      b.p('box', WOOD, [0, -0.02, -0.1], [0.12, 0.17, 0.3], null, { parent: g });
      b.p('box', GUN, [0, -0.15, 0.24], [0.08, 0.2, 0.1], [12, 0, 0], { parent: g, shadow: false });
      b.p('cyl8', GM, [0, 0.06, 0.82], [0.075, 0.44, 0.075], [90, 0, 0], { parent: g, shadow: false });
      b.p('cyl8', gold ? GOLD : NAVY, [0, 0.06, 1.0], [0.12, 0.09, 0.12], [90, 0, 0], { parent: g, shadow: false });
      b.p('box', 0x6ff0ff, [0, 0.13, 0.08], [0.04, 0.03, 0.2], null, { parent: g, glow: 1.8, shadow: false });
      if (L >= 2) {
        b.p('cyl', 0x2b2f38, [0, 0.21, 0.32], [0.09, 0.34, 0.09], [90, 0, 0], { parent: g, shadow: false });
        b.p('cyl', 0x6ff0ff, [0, 0.21, 0.5], [0.07, 0.02, 0.07], [90, 0, 0], { parent: g, glow: 2.6, shadow: false });
      }
      if (L >= 4) {
        b.p('cyl', NAVY, [0, -0.22, 0.38], [0.32, 0.14, 0.32], [0, 0, 90], { parent: g });
        b.p('cyl', 0xe0b040, [0, -0.22, 0.38], [0.2, 0.15, 0.2], [0, 0, 90], { parent: g, shadow: false });
      }
      muzzles.push(muzzleAt(g, [0, 0.06, 1.06]));
    }
  };
  gun(1);
  b.a(R.shoulders[1], 'idleRot', { ax: 'x', amp: 0.55 });
  if (dual) {
    gun(0);
    b.a(R.shoulders[0], 'idleRot', { ax: 'x', amp: 0.55 });
  } else {
    b.a(R.arms[0], 'swing', { ax: 'x', amp: 0.1, sp: 1.6 });
    b.a(R.shoulders[0], 'fidget', { ax: 'z', amp: -0.5, r: rnd(6, 9), dur: 1.2, idle: true }); // little wave
  }
  b.a(R.head, 'fidget', { ax: 'z', amp: 0.18, r: rnd(5, 8), dur: 0.9, idle: true });
  // Lv1 helmet
  if (L >= 1) {
    b.p('hemi', STEELH, [0, 0.13, -0.03], [0.82, 0.55, 0.82], null, { parent: R.head, gloss: true });
    b.p('cyl', NAVY, [0, 0.14, 0.02], [0.86, 0.05, 0.86], null, { parent: R.head, shadow: false });
    b.p('box', gold ? GOLD : 0x3a8dde, [0, 0.33, -0.02], [0.08, 0.1, 0.5], null, { parent: R.head, shadow: false });
  }
  // Lv2 scout visor: monocle + antenna
  if (L >= 2) {
    ring(b, GOLD, [0.14, 0.05, 0.4], 0.12, R.head, { rot: [0, 0, 0], th: 0.8, glow: 1.2 });
    b.p('cyl', 0x6ff0ff, [0.14, 0.05, 0.41], [0.2, 0.01, 0.2], [90, 0, 0], { parent: R.head, glow: 1.2, opacity: 0.45 });
    b.p('cyl8', IRON, [-0.24, 0.42, -0.08], [0.03, 0.4, 0.03], [0, 0, 14], { parent: R.head, shadow: false });
    const tip = b.p('sphere', 0xff5a4a, [-0.29, 0.63, -0.08], 0.08, null, { parent: R.head, glow: 3 });
    b.a(tip, 'pulse', { amp: 0.4, sp: 5 });
  }
  // Lv3 floating shoulder plates
  if (L >= 3) R.shoulders.forEach((sh, i) => {
    const sd = i ? 1 : -1;
    const p = b.g([sd * 0.08, 0.16, 0], [0, 0, -sd * 20], sh);
    b.a(p, 'float', { amp: 0.03, sp: 2.2 });
    b.p('hemi', NAVY, [0, 0, 0], [0.5, 0.26, 0.48], null, { parent: p, gloss: true });
    b.p('sphere', gold ? GOLD : 0xe0b040, [0, 0.12, 0.16], 0.07, null, { parent: p, shadow: false });
  });
  // Lv4 ammo backpack + belt
  if (L >= 4) {
    const pack = b.g([0, 1.72 * 0.9, -0.46], null, R.up);
    b.a(pack, 'float', { amp: 0.03, sp: 1.8 });
    b.p('cyl', NAVY, [0, 0, 0], [0.5, 0.36, 0.5], [0, 0, 90], { parent: pack });
    b.p('cyl', 0xe0b040, [0, 0, 0], [0.3, 0.38, 0.3], [0, 0, 90], { parent: pack, shadow: false });
    ring(b, 0x8a5a34, [0, 1.13 * 0.9, 0], 0.32, R.up, { th: 1.4 });
    around(5, (a) => b.p('capsule', 0xe0b040, [Math.cos(a) * 0.33, 1.13 * 0.9, Math.sin(a) * 0.33], [0.06, 0.06, 0.06], null, { parent: R.up, shadow: false }), 0.3);
  }
  // Lv7 crown + cape
  if (L >= 7) {
    const crown = b.g([0, 0.72, -0.03], null, R.head);
    b.a(crown, 'spin', { sp: 1.2 });
    b.a(crown, 'bob', { amp: 0.04, sp: 2 });
    ring(b, GOLD, [0, 0, 0], 0.22, crown, { glow: 1.4 });
    around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.22, 0.12, Math.sin(a) * 0.22], [0.1, 0.24, 0.1], null, { parent: crown, glow: 1.6 }));
    const cape = b.g([0, 2.0 * 0.9, -0.38], [8, 0, 0], R.up);
    b.a(cape, 'swing', { ax: 'x', amp: 0.12, sp: 1.8 });
    b.p('box', 0xd8473a, [0, -0.6, 0], [0.78, 1.15, 0.05], null, { parent: cape });
    b.p('box', GOLD, [0, -1.17, 0.01], [0.8, 0.07, 0.06], null, { parent: cape, shadow: false });
    b.p('star', GOLD, [0, 0.02, 0.34], 0.26, null, { parent: R.torso, glow: 1.8, shadow: false });
  }
  return { yaw, muzzles };
};

// ============================================================ BOOMSTACK CANNON (turret)
T.cannon = (b, L) => {
  const y = baseMech(b, 0xff9a3c, 1.25, L);
  const OR = 0xff9a3c, GUN = 0x2e333d, PLATE = 0x5a6272;
  b.p('gear', 0x6b7384, [0, y + 0.08, 0], [2.3, 2.3, 0.7], [90, 0, 0]);
  const yaw = b.g([0, y + 0.18, 0]);
  b.p('cyl', IRON, [0, 0.32, 0], [1.62, 0.64, 1.62], null, { parent: yaw });
  ring(b, OR, [0, 0.58, 0], 0.82, yaw, { th: 0.7 });
  ring(b, IRON_D, [0, 0.06, 0], 0.82, yaw, { th: 0.7 });
  around(12, (a) => b.p('sphere', 0x9aa3b4, [Math.cos(a) * 0.81, 0.32, Math.sin(a) * 0.81], 0.08, null, { parent: yaw, shadow: false }));
  // viewport "face" with blinking amber lamps
  const face = b.g([0, 0.36, 0.78], null, yaw);
  b.p('box', 0x1a1d24, [0, 0, 0], [0.62, 0.16, 0.08], null, { parent: face, shadow: false });
  const lamps = b.g([0, 0, 0.04], null, face);
  b.a(lamps, 'blink', { r: rnd(3, 5) });
  for (const sd of [-1, 1]) b.p('box', 0xffb347, [sd * 0.16, 0, 0], [0.12, 0.08, 0.03], null, { parent: lamps, glow: 2.6, shadow: false });
  // chimney with soot puffs
  b.p('cyl', GUN, [-0.55, 0.9, -0.5], [0.22, 0.6, 0.22], null, { parent: yaw });
  b.p('cyl', OR, [-0.55, 1.22, -0.5], [0.3, 0.08, 0.3], null, { parent: yaw, shadow: false });
  for (let i = 0; i < 2; i++) {
    const puff = b.p('sphere', 0x6b6f78, [-0.55, 1.45 + i * 0.25, -0.5], 0.2 - i * 0.05, null, { parent: yaw, soft: true, shadow: false });
    b.a(puff, 'float', { amp: 0.08, sp: 1.4 + i });
    b.a(puff, 'pulse', { amp: 0.25, sp: 2 + i });
  }
  // pressure gauge
  const gauge = b.g([0.6, 0.45, -0.55], [0, 135, 0], yaw);
  b.p('cyl', WHITE, [0, 0, 0], [0.32, 0.05, 0.32], [90, 0, 0], { parent: gauge, shadow: false });
  ring(b, 0x9aa3b4, [0, 0, 0], 0.16, gauge, { rot: [0, 0, 0], th: 0.6 });
  const needle = b.g([0, 0, 0.03], null, gauge);
  b.a(needle, 'swing', { ax: 'z', amp: 0.7, sp: 1.3 });
  b.p('box', 0xd8473a, [0, 0.06, 0], [0.025, 0.13, 0.01], null, { parent: needle, shadow: false });
  // barrel stack
  const barrels = L >= 5 ? 3 : L >= 3 ? 2 : 1;
  const w = L >= 2 ? 0.6 : 0.5;
  const stack = b.g([0, 0, 0], null, yaw);
  b.a(stack, 'glance', { ax: 'x', amp: 0.08, sp: 0.3, idle: true });
  for (const sd of [-1, 1]) {
    b.p('box', PLATE, [sd * 0.5, 0.75 + barrels * 0.3, 0], [0.1, 0.5 + barrels * 0.6, 0.75], null, { parent: stack });
    b.p('cyl8', 0x9aa3b4, [sd * 0.56, 0.95, 0], [0.16, 0.06, 0.16], [0, 0, 90], { parent: stack, shadow: false });
  }
  const muzzles = [];
  for (let i = 0; i < barrels; i++) {
    const g = b.g([0, 0.95 + i * 0.6, 0.05], [-12, 0, 0], stack);
    b.a(g, 'recoil', { ax: 'z', amp: 0.2 });
    b.p('sphere', i % 2 ? PLATE : IRON, [0, 0, -0.12], [w * 1.5, w * 1.2, w * 1.5], null, { parent: g, gloss: true });
    b.p('cyl', GUN, [0, 0, 0.6], [w, 1.2, w], [90, 0, 0], { parent: g });
    ring(b, L >= 1 ? OR : PLATE, [0, 0, 0.3], w * 0.55, g, { rot: [0, 0, 0], th: 0.8 });
    ring(b, L >= 1 ? OR : PLATE, [0, 0, 0.82], w * 0.55, g, { rot: [0, 0, 0], th: 0.8 });
    b.p('cyl', L >= 5 ? GOLD : IRON_D, [0, 0, 1.22], [w * 1.2, 0.16, w * 1.2], [90, 0, 0], { parent: g });
    b.p('cyl', 0x111318, [0, 0, 1.3], [w * 0.7, 0.03, w * 0.7], [90, 0, 0], { parent: g, shadow: false });
    muzzles.push(muzzleAt(g, [0, 0, 1.34]));
  }
  if (L >= 2) {
    const rack = b.g([0.95, 0.15, -0.35], null, yaw);
    b.p('box', 0x9b6a3f, [0, 0.15, 0], [0.55, 0.3, 0.55], null, { parent: rack });
    b.p('box', 0x6e4a2e, [0, 0.31, 0], [0.57, 0.04, 0.57], null, { parent: rack, shadow: false });
    for (let i = 0; i < 3; i++) {
      b.p('cyl', 0x5a6272, [(i - 1) * 0.17, 0.48, 0], [0.13, 0.3, 0.13], null, { parent: rack });
      b.p('sphere', OR, [(i - 1) * 0.17, 0.64, 0], 0.13, null, { parent: rack, shadow: false });
    }
  }
  if (L >= 4) around(6, (a) => {
    b.p('box', 0x6a7282, [Math.cos(a) * 0.92, 0.36, Math.sin(a) * 0.92], [0.55, 0.62, 0.12], [-12, -a * R2D + 90, 0], { parent: yaw });
    b.p('sphere', OR, [Math.cos(a) * 0.99, 0.55, Math.sin(a) * 0.99], 0.07, null, { parent: yaw, shadow: false });
  }, 0.26);
  if (L >= 6) {
    b.p('cyl', PLATE, [0, 0.95, -1.05], [0.85, 0.8, 0.85], [0, 0, 90], { parent: yaw });
    const core = b.p('sphere', OR, [0, 0.95, -1.05], 0.5, null, { parent: yaw, glow: 2.8 });
    b.a(core, 'pulse', { amp: 0.15, sp: 4 });
    ring(b, GOLD, [0, 0.95, -1.05], 0.44, yaw, { rot: [0, 90, 0], th: 0.7, glow: 1.2 });
    goldTrim(b, 0.62, 0.86, yaw);
  }
  return { yaw, muzzles };
};

// ============================================================ PRISM LANCER (humanoid)
T.prism = (b, L) => {
  const y = basePlat(b, 0xa36bff, 1.0, L);
  const VIO = 0xb7a2ff, VIO2 = 0x8f74ee, CRY = 0xd7b8ff;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 0.92, col: VIO, limb: VIO2, foot: 0x6a4fc8, headCol: 0xc8b8ff,
    arm: [[-48, 0, -30], [-84, 0, -6]],
    eye: { iris: 0xd36bff, lid: VIO2, lidTilt: 10 },
  });
  const cry = (parent, pos, sc, rot, o = {}) => b.p('oct', o.col ?? CRY, pos, sc, rot, { parent, emissive: 0x7a3cff, ei: 0.45, flat: true, ...o });
  // crystal pauldrons + crest
  R.shoulders.forEach((sh, i) => {
    const sd = i ? 1 : -1;
    const g = b.g([sd * 0.12, 0.22, 0], [0, 0, -sd * 25], sh);
    b.a(g, 'float', { amp: 0.03, sp: 2 });
    cry(g, [0, 0, 0], [0.26, 0.5, 0.26]);
  });
  const crestS = L >= 3 ? 1.3 : 1;
  cry(R.head, [0, 0.5, -0.05], [0.2 * crestS, 0.5 * crestS, 0.2 * crestS], [-15, 0, 0]);
  cry(R.head, [0.18, 0.4, -0.1], [0.12, 0.3, 0.12], [-10, 0, -30]);
  cry(R.head, [-0.18, 0.4, -0.1], [0.12, 0.3, 0.12], [-10, 0, 30]);
  b.p('oct', 0xffffff, [0, 0.02, 0.36], 0.12, null, { parent: R.torso, glow: 2.6, shadow: false });
  // lance
  const lance = b.g([0, 0, 0.05], null, R.hands[1]);
  b.a(lance, 'recoil', { ax: 'z', amp: 0.08 });
  const len = L >= 3 ? 2.0 : 1.6;
  b.p('cyl8', GOLD, [0, 0, -0.1], [0.08, 0.6, 0.08], [90, 0, 0], { parent: lance, shadow: false });
  b.p('frustum', WHITE, [0, 0, 0.32], [0.42, 0.3, 0.42], [-90, 0, 0], { parent: lance });
  ring(b, GOLD, [0, 0, 0.2], 0.2, lance, { rot: [0, 0, 0], th: 0.8 });
  const blade = cry(lance, [0, 0, 0.45 + len / 2], [0.26, len, 0.26], [90, 0, 0]);
  b.p('oct', 0xffffff, [0, 0, 0.45 + len / 2], [0.1, len * 0.8, 0.1], [90, 0, 0], { parent: lance, glow: 2.6, shadow: false });
  const muzzles = [muzzleAt(lance, [0, 0, 0.5 + len])];
  b.a(R.shoulders[1], 'idleRot', { ax: 'x', amp: -0.95 });
  // off hand: floating prism
  const fp = b.g([0, 0.32, 0], null, R.hands[0]);
  b.a(fp, 'float', { amp: 0.06, sp: 2.2 });
  const fpc = cry(fp, [0, 0, 0], [0.2, 0.32, 0.2]);
  b.a(fpc, 'spin', { sp: 2 });
  b.a(R.shoulders[0], 'swing', { ax: 'x', amp: 0.1, sp: 1.4 });
  if (L >= 1) {
    const t = b.p('tet', 0xff7ad9, [0, 0.2, 0], 0.22, null, { parent: R.head, glow: 1.6, shadow: false });
    b.a(t, 'orbit', { r: 0.6, sp: 2.2, amp: 0.12 });
  }
  if (L >= 2) for (let i = 0; i < 2; i++) {
    const rg = b.g([0, 0, 0.75 + i * 0.5 * (len / 1.6)], null, lance);
    b.a(rg, 'spin', { ax: 'z', sp: i ? -2 : 2 });
    ring(b, i ? GOLD : 0xff7ad9, [0, 0, 0], 0.26 - i * 0.04, rg, { rot: [0, 0, 0], thin: true, glow: 1.8, th: 1.4 });
    around(3, (a) => b.p('tet', 0xffffff, [Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0], 0.07, null, { parent: rg, glow: 2, shadow: false }));
  }
  if (L >= 4) for (let i = 0; i < 3; i++) {
    const s = cry(null, [0, y + 1.6, 0], [0.24, 0.46, 0.24], null, { col: 0xe9d6ff });
    b.a(s, 'orbit', { r: 1.35, sp: 0.9, ph: i * 2.1, amp: 0.4 });
  }
  if (L >= 5) {
    const halo = b.g([0, 0.1, -0.35], [90, 0, 0], R.head);
    b.a(halo, 'spin', { ax: 'z', sp: 0.8 });
    ring(b, GOLD, [0, 0, 0], 0.48, halo, { rot: [0, 0, 0], thin: true, glow: 1.8, th: 1.5 });
    around(8, (a) => b.p('star4', GOLD, [Math.cos(a) * 0.48, Math.sin(a) * 0.48, 0], 0.16, [0, 0, a * R2D], { parent: halo, glow: 1.8, shadow: false }));
  }
  if (L >= 6) {
    const fam = b.g([-1.05, 2.1, 0.2], null, yaw);
    b.a(fam, 'float', { amp: 0.14, sp: 1.6 });
    const fc = cry(fam, [0, 0, 0], [0.42, 0.75, 0.42], null, { col: 0xff9be6 });
    b.a(fc, 'spin', { sp: -1.5 });
    b.p('oct', 0xffffff, [0, 0, 0], 0.18, null, { parent: fam, glow: 3, shadow: false });
    muzzles.push(muzzleAt(fam, [0, 0.1, 0.3]));
  }
  return { yaw, muzzles };
};

// ============================================================ SHARD HALO (entity: seraph)
T.halo = (b, L) => {
  const y = baseRune(b, 0x2fd6c1, 0.95, L);
  const TEAL = 0x2fd6c1, gold = L >= 5;
  const yaw = b.g([0, y + 1.95, 0]);
  b.a(yaw, 'bob', { amp: 0.14, sp: 1.6 });
  const core = b.g([0, 0, 0], null, yaw);
  b.a(core, 'wobble', { amp: 0.06, sp: 1.2 });
  orb(b, WHITE, [0, 0, 0], 1.15, core);
  ring(b, gold ? GOLD : TEAL, [0, -0.3, 0], 0.5, core, { th: 0.6 });
  const visor = b.g([0, 0.1, 0], null, core);
  b.a(visor, 'blink', { r: rnd(4, 6) });
  b.p('arc', gold ? GOLD : 0x9ffff0, [0, -0.02, 0.0], [1.24, 1.24, 1.6], [90, 0, 0], { parent: visor, glow: 1.8, shadow: false });
  b.p('oct', TEAL, [0, 0.02, 0.62], [0.12, 0.18, 0.06], null, { parent: visor, glow: 2.6, shadow: false });
  const muzzles = [muzzleAt(core, [0, 0.05, 0.65])];
  // tail
  [0.5, 0.36, 0.24].forEach((d, i) => {
    const t = orb(b, i % 2 ? TEAL : WHITE, [0, -0.85 - i * 0.42, -0.08 * i], d, yaw);
    b.a(t, 'float', { amp: 0.05, sp: 2 + i * 0.4 });
  });
  // shard wings
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.55, 0.15, -0.15], null, yaw);
    b.a(w, 'flap', { ax: 'z', amp: 0.22, sp: 2.6, ph: sd > 0 ? 0 : Math.PI });
    for (let k = 0; k < 3; k++) {
      const len = 0.9 - k * 0.18;
      b.p('blade', k === 0 && gold ? GOLD : k ? 0xbff7ee : WHITE, [sd * (0.42 + k * 0.05), 0.3 - k * 0.26, -k * 0.05], [len * 0.9, len, 2], [0, 0, sd * (-70 + k * 28)], { parent: w, glow: k === 0 && gold ? 1.3 : 0 });
    }
  }
  // crown halo
  const hal = b.g([0, 0.9, -0.05], [90, 0, 0], yaw);
  b.a(hal, 'spin', { ax: 'z', sp: 0.9 });
  ring(b, gold ? GOLD : 0x9ffff0, [0, 0, 0], gold ? 0.5 : 0.36, hal, { rot: [0, 0, 0], thin: true, glow: 2, th: 1.6 });
  if (gold) around(6, (a) => b.p('star4', GOLD, [Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0], 0.18, null, { parent: hal, glow: 2, shadow: false }));
  if (L >= 3) around(7, (a) => {
    b.p('cone', gold ? GOLD : TEAL, [Math.cos(a) * 0.5, Math.sin(a) * 0.5 + 0.1, -0.25], [0.12, 0.42, 0.12], [-20, 0, a * R2D - 90], { parent: core, glow: gold ? 1.3 : 0 });
  }, Math.PI * 0.07);
  // shard rings (world-space spin, outside yaw)
  const shardCol = gold ? GOLD : 0x7ff6e6;
  const rings = L >= 4 ? 3 : L >= 2 ? 2 : 1;
  const rr = b.g([0, y + 1.95, 0]);
  b.a(rr, 'bob', { amp: 0.14, sp: 1.6 });
  for (let k = 0; k < rings; k++) {
    const rg = b.g([0, 0, 0], [k * 50, k * 35, 0], rr);
    b.a(rg, 'spin', { ax: 'y', sp: (k % 2 ? -1 : 1) * (1.4 + k * 0.35) });
    const n = (L >= 1 ? 7 : 5) + k * 2;
    around(n, (a) => b.p('oct', shardCol, [Math.cos(a) * (1.3 + k * 0.35), 0, Math.sin(a) * (1.3 + k * 0.35)], [0.2, 0.46, 0.2], [0, -a * R2D, 25], { parent: rg, glow: gold ? 1.5 : 1.25, shadow: false }));
  }
  return { yaw, muzzles };
};

// ============================================================ RAILSPIRE (turret)
T.rail = (b, L) => {
  const y = baseMech(b, 0x5ff0ff, 1.0, L);
  const NAVY = 0x2c3e66, CY = 0x5ff0ff;
  b.p('hex', NAVY, [0, y + 0.85, 0], [1.0, 1.7, 1.0], null, { flat: true });
  around(3, (a) => {
    const g = b.g([Math.cos(a) * 0.44, y + 0.85, Math.sin(a) * 0.44], [0, -a * R2D + 90, 0]);
    b.p('box', WHITE, [0, 0, 0], [0.42, 1.25, 0.04], null, { parent: g, shadow: false });
    const strip = b.p('box', CY, [0, 0.3, 0.03], [0.08, 0.5, 0.02], null, { parent: g, glow: 2, shadow: false });
    b.a(strip, 'pulse', { amp: 0.2, sp: 3, ph: a });
  }, Math.PI / 6);
  // cables
  for (const sd of [-1, 1]) {
    b.p('cyl8', IRON_D, [sd * 0.36, y + 0.95, -0.42], [0.1, 1.6, 0.1], null, { shadow: false });
    for (let k = 0; k < 3; k++) b.p('box', 0x9aa3b4, [sd * 0.36, y + 0.4 + k * 0.5, -0.4], [0.16, 0.05, 0.12], null, { shadow: false });
  }
  b.p('cyl', WHITE, [0, y + 1.77, 0], [1.05, 0.14, 1.05]);
  if (L >= 4) around(3, (a) => b.p('wedge', WHITE, [Math.cos(a) * 0.62, y + 0.4, Math.sin(a) * 0.62], [0.08, 0.7, 0.5], [0, -a * R2D, 0], {}), 0.5);
  const yaw = b.g([0, y + 2.1, 0]);
  b.p('box', WHITE, [0, 0, 0], [0.86, 0.5, 1.0], null, { parent: yaw });
  b.p('box', NAVY, [0, 0.28, -0.1], [0.6, 0.12, 0.7], null, { parent: yaw });
  b.p('box', IRON, [0, -0.02, -0.72], [0.62, 0.42, 0.42], null, { parent: yaw });
  const eye = b.p('sphere', CY, [0, 0.05, 0.5], 0.16, null, { parent: yaw, glow: 2.6 });
  b.a(eye, 'pulse', { amp: 0.25, sp: 2.4 });
  const ant = b.g([0.3, 0.3, -0.5], null, yaw);
  b.a(ant, 'swing', { ax: 'x', amp: 0.12, sp: 2.2 });
  b.p('cyl8', IRON, [0, 0.35, 0], [0.03, 0.7, 0.03], null, { parent: ant, shadow: false });
  const at = b.p('sphere', 0xff5a4a, [0, 0.72, 0], 0.07, null, { parent: ant, glow: 3 });
  b.a(at, 'blink', { r: 1.2 });
  if (L >= 4) for (const sd of [-1, 1]) b.p('wedge', WHITE, [sd * 0.5, 0.1, -0.35], [0.05, 0.5, 0.7], [0, 0, 0], { parent: yaw });
  const scan = b.g([0, 0.08, 0.1], null, yaw);
  b.a(scan, 'glance', { ax: 'x', amp: 0.12, sp: 0.4, idle: true });
  const pitch = b.g([0, 0, 0], null, scan);
  b.a(pitch, 'recoil', { ax: 'z', amp: 0.28 });
  const len = L >= 2 ? 2.7 : 2.1;
  for (const x of [-0.17, 0.17]) b.p('box', STEEL, [x, 0, len / 2], [0.1, 0.17, len], null, { parent: pitch });
  b.p('box', NAVY, [0, -0.13, 0.42], [0.5, 0.12, 0.65], null, { parent: pitch });
  if (L >= 3) b.p('box', CY, [0, 0, len / 2 + 0.2], [0.06, 0.06, len - 0.4], null, { parent: pitch, glow: 2.4, shadow: false });
  const coils = L >= 3 ? 4 : 3;
  for (let i = 0; i < coils; i++) {
    const c = ring(b, L >= 3 ? CY : 0x8ea2c4, [0, 0, 0.6 + i * ((len - 0.7) / coils)], 0.15, pitch, { rot: [0, 0, 0], th: 1.2, glow: L >= 3 ? 2 : 0 });
    if (L >= 3) b.a(c, 'pulse', { amp: 0.12, sp: 6, ph: i });
  }
  if (L >= 1) {
    b.p('cyl', IRON_D, [0, 0.3, 0.25], [0.16, 0.65, 0.16], [90, 0, 0], { parent: pitch });
    b.p('cyl', CY, [0, 0.3, 0.58], [0.13, 0.03, 0.13], [90, 0, 0], { parent: pitch, glow: 2.5, shadow: false });
    b.p('cyl', 0xff3a3a, [0, 0.3, 2.1], [0.02, 3.0, 0.02], [90, 0, 0], { parent: pitch, glow: 2, opacity: 0.6, shadow: false });
  }
  if (L >= 5) for (let i = 0; i < 3; i++) {
    const o = b.p('sphere', CY, [0, y + 1.1, 0], 0.24, null, { glow: 2.6 });
    b.a(o, 'orbit', { r: 0.95, sp: 1.6, ph: i * 2.1, amp: 0.25 });
  }
  if (L >= 6) {
    around(4, (a) => b.p('box', GOLD, [Math.cos(a) * 0.38, 0.55, Math.sin(a) * 0.38], [0.08, 0.5, 0.08], null, { parent: yaw, glow: 1.6 }), 0.78);
    goldTrim(b, y + 1.77, 0.56);
  }
  return { yaw, muzzles: [muzzleAt(pitch, [0, 0, len + 0.1])] };
};

// ============================================================ BLADE DANCER (humanoid)
T.blade = (b, L) => {
  const y = basePlat(b, 0xff4f7a, 0.9, L);
  const PK = 0xff7aa2, PK2 = 0xffb3c8, MAG = 0xd8406e;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 0.86, col: PK, limb: PK2, foot: MAG,
    arm: [[-25, 0, -72], [-25, 0, 72]],
    eye: { iris: 0xff4f9a, lid: PK, lidTilt: -6 },
  });
  b.a(R.root, 'twirl', { ax: 'y', r: rnd(6, 9), dur: 1.1, idle: true });
  b.a(R.root, 'hop', { amp: 0.12, r: 4.2, dur: 0.45 });
  R.arms.forEach((a, i) => b.a(a, 'swing', { ax: 'z', amp: 0.12, sp: 1.8, ph: i * Math.PI }));
  // tutu
  b.p('frustum', WHITE, [0, 0.95, 0], [1.05, 0.26, 1.05], [180, 0, 0], { parent: R.up });
  b.p('frustum', PK, [0, 0.86, 0], [1.25, 0.2, 1.25], [180, 0, 0], { parent: R.up });
  // hair bun + ponytail
  orb(b, MAG, [0, 0.42, -0.12], 0.34, R.head);
  for (const sd of [-1, 1]) b.p('cone', 0xffd24a, [sd * 0.12, 0.52, -0.12], [0.1, 0.2, 0.1], [0, 0, sd * -70], { parent: R.head, shadow: false });
  let tail = R.head;
  [0.26, 0.22, 0.18].forEach((d, i) => {
    tail = b.g([0, i ? -0.16 : 0.2, i ? -0.1 : -0.36], null, tail);
    b.a(tail, 'swing', { ax: 'x', amp: 0.25, sp: 2.4, ph: i * 0.8 });
    orb(b, MAG, [0, 0, 0], d, tail);
  });
  if (L >= 2) for (const sd of [-1, 1]) {
    b.p('leaf', WHITE, [sd * 0.17, 0.08, 0.3], [0.28, 0.32, 1], [0, sd * 18, sd * 62], { parent: R.head, shadow: false });
    b.p('leaf', 0xff4f7a, [sd * 0.3, 0.14, 0.26], [0.1, 0.24, 1], [0, sd * 24, sd * 30], { parent: R.head, glow: 1.6, shadow: false });
  }
  // orbiting blades
  const drift = b.g([0, 1.05, 0], null, yaw);
  b.a(drift, 'spin', { sp: 0.9 });
  const spinner = b.g([0, 0, 0], null, drift);
  b.a(spinner, 'fireSpin', { ax: 'y', sp: 1 });
  const n = L >= 4 ? 4 : L >= 1 ? 3 : 2;
  const len = L >= 3 ? 1.35 : 1.0;
  around(n, (a) => {
    const arm = b.g([0, 0, 0], [0, -a * R2D, 0], spinner);
    const fl = b.g([0.85, 0, 0], null, arm);
    orb(b, MAG, [-0.08, 0, 0], 0.16, fl);
    b.p('box', 0xffd24a, [0.06, 0, 0], [0.06, 0.34, 0.08], null, { parent: fl, shadow: false });
    b.p('blade', 0xdfe8f6, [0.1 + len * 0.5, 0, 0], [len * 0.55, len * 1.15, 1.6], [0, 0, -90], { parent: fl, gloss: true });
    b.p('box', L >= 6 ? 0xff4f7a : 0xff9ab8, [0.1 + len * 0.45, 0, 0], [len * 0.8, 0.03, 0.12], null, { parent: fl, glow: L >= 6 ? 2.6 : 1.4, shadow: false });
  });
  if (L >= 5) R.hands.forEach((hand, i) => {
    let p = hand;
    for (let k = 0; k < 3; k++) {
      p = b.g([0, -0.12, -0.18], null, p);
      b.a(p, 'swing', { ax: 'x', amp: 0.35, sp: 3, ph: k + i });
      b.p('leaf', k % 2 ? 0xffd24a : 0xff4f7a, [0, 0, -0.12], [0.16, 0.32, 1], [70, 0, 0], { parent: p, shadow: false });
    }
  });
  if (L >= 6) {
    const r2 = b.g([0, 2.0, 0], null, yaw);
    b.a(r2, 'spin', { sp: -2.6 });
    around(6, (a) => b.p('blade', 0xffd24a, [Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7], [0.35, 0.4, 0.6], [90, 0, -a * R2D], { parent: r2, glow: 1.8, shadow: false }));
  }
  return { yaw, muzzles: [spinner] };
};

// ============================================================ MORTAR DOME (turret)
T.mortar = (b, L) => {
  const y = baseMech(b, 0x9aa84a, 1.35, L);
  const OL = 0x6b7a3a, OL2 = 0x56632c, SAND = 0xd8c49a;
  b.p('hemi', OL, [0, y, 0], [2.5, 1.55, 2.5], null, { gloss: true });
  ring(b, OL2, [0, y + 0.3, 0], 1.17, null, { thin: true, th: 1.4 });
  ring(b, OL2, [0, y + 0.58, 0], 0.88, null, { thin: true, th: 1.4 });
  around(10, (a) => b.p('sphere', 0x9aa3b4, [Math.cos(a) * 1.16, y + 0.3, Math.sin(a) * 1.16], 0.07, null, { shadow: false }));
  b.p('box', 0x14170f, [0, y + 0.42, 1.08], [0.8, 0.13, 0.25], [-18, 0, 0]);
  const lamp = b.g([0, y + 0.44, 1.15], [-18, 0, 0]);
  b.a(lamp, 'blink', { r: rnd(3, 5) });
  for (const sd of [-1, 1]) b.p('box', 0xffe066, [sd * 0.18, 0, 0.04], [0.12, 0.06, 0.03], null, { parent: lamp, glow: 2.6, shadow: false });
  // periscope
  const peri = b.g([-0.55, y + 0.95, -0.35]);
  b.a(peri, 'glance', { ax: 'y', amp: 1.4, sp: 0.35 });
  b.p('cyl8', IRON, [0, 0.25, 0], [0.12, 0.6, 0.12], null, { parent: peri });
  b.p('box', IRON, [0, 0.58, 0.06], [0.16, 0.16, 0.28], null, { parent: peri });
  b.p('box', 0x8ff4ff, [0, 0.58, 0.21], [0.11, 0.08, 0.02], null, { parent: peri, glow: 2, shadow: false });
  if (L >= 1) around(11, (a, i) => {
    b.p('capsule', i % 2 ? SAND : 0xc9b384, [Math.cos(a) * 1.42, y + 0.15, Math.sin(a) * 1.42], [0.36, 0.26, 0.34], [0, -a * R2D, 90]);
    if (i % 2) b.p('capsule', SAND, [Math.cos(a + 0.28) * 1.4, y + 0.38, Math.sin(a + 0.28) * 1.4], [0.3, 0.22, 0.3], [0, -(a + 0.28) * R2D, 90], { shadow: false });
  });
  const yaw = b.g([0, y + 0.62, 0]);
  b.p('cyl', IRON, [0, 0.1, 0], [1.1, 0.2, 1.1], null, { parent: yaw });
  const crank = b.p('gear6', 0x9aa3b4, [0.62, 0.25, -0.1], [0.4, 0.4, 0.6], [0, 90, 0], { parent: yaw });
  b.a(crank, 'spin', { ax: 'z', sp: 0.8 });
  const tubes = L >= 5 ? 3 : L >= 2 ? 2 : 1;
  const muzzles = [];
  const w = L >= 4 ? 0.5 : 0.4;
  for (let i = 0; i < tubes; i++) {
    const x = tubes === 1 ? 0 : (i - (tubes - 1) / 2) * 0.56;
    const t = b.g([x, 0.18, 0.15], [-52, 0, 0], yaw);
    b.a(t, 'recoil', { ax: 'z', amp: 0.22 });
    b.p('sphere', IRON, [0, 0, -0.05], w * 1.15, null, { parent: t, gloss: true });
    b.p('cyl', 0x3f4a2a, [0, 0, 0.55], [w, 1.3, w], [90, 0, 0], { parent: t });
    ring(b, L >= 4 ? GOLD : 0x2a3020, [0, 0, 1.15], w * 0.55, t, { rot: [0, 0, 0], th: 1, glow: L >= 4 ? 1.1 : 0 });
    ring(b, 0x2a3020, [0, 0, 0.5], w * 0.53, t, { rot: [0, 0, 0], th: 0.7 });
    muzzles.push(muzzleAt(t, [0, 0, 1.25]));
  }
  // shell rack
  for (let i = 0; i < 4; i++) {
    b.p('cyl', 0x5a6272, [-1.0 + i * 0.18, y + 0.55, 0.5], [0.13, 0.32, 0.13], null, { shadow: false });
    b.p('sphere', 0xff8a3c, [-1.0 + i * 0.18, y + 0.72, 0.5], 0.13, null, { shadow: false });
  }
  if (L >= 3) {
    const dish = b.g([1.0, y + 1.05, -0.6]);
    b.a(dish, 'spin', { sp: 1.2 });
    b.p('cyl8', IRON, [0, -0.3, 0], [0.08, 0.6, 0.08], null, { parent: dish });
    b.p('hemi', WHITE, [0, 0.1, 0.1], [0.75, 0.3, 0.75], [-70, 0, 0], { parent: dish });
    const bl = b.p('sphere', 0xff5a4a, [0, 0.18, 0.32], 0.08, null, { parent: dish, glow: 3 });
    b.a(bl, 'blink', { r: 0.9 });
  }
  if (L >= 5) for (const sd of [-1, 1]) {
    b.p('cyl8', 0x8a6a4a, [sd * 1.25, y + 1.0, 0.8], [0.05, 1.7, 0.05]);
    const f = b.g([sd * 1.25, y + 1.62, 0.8]);
    b.a(f, 'swing', { ax: 'y', amp: 0.45, sp: 3.6, ph: sd });
    b.p('box', 0xff5a4a, [0.3, 0, 0], [0.55, 0.35, 0.03], null, { parent: f });
    b.p('star', WHITE, [0.3, 0, 0.02], 0.2, null, { parent: f, shadow: false });
  }
  return { yaw, muzzles };
};

// ============================================================ VOLT JELLY (entity)
T.volt = (b, L) => {
  const y = baseRune(b, 0x6ad8ff, 0.95, L);
  const CY = 0x6ad8ff, COP = 0xc9733b;
  const muzzles = [];
  const jelly = (parent, pos, s, tentN, segs, main) => {
    const g = b.g(pos, null, parent);
    b.a(g, 'bob', { amp: 0.15 * s, sp: 1.3 });
    const bell = b.g([0, 0, 0], null, g);
    b.a(bell, 'breathe', { amp: 0.06, sp: 2.4 });
    b.p('bell', 0x9fe9ff, [0, 0, 0], [1.5 * s, 1.3 * s, 1.5 * s], null, { parent: bell, emissive: 0x3cb8ff, ei: 0.35, gloss: true, side: 2 });
    const core = b.p('sphere', 0xe8fbff, [0, 0.05 * s, 0], 0.55 * s, null, { parent: g, glow: 2.6 });
    b.a(core, 'pulse', { amp: 0.18, sp: 5 });
    for (let k = 0; k < 2; k++) {
      const c = ring(b, CY, [0, 0.1 * s, 0], 0.34 * s, g, { thin: true, glow: 2.4, rot: [90 + k * 60, k * 50, 0], th: 1.5 });
      b.a(c, 'spin', { ax: 'z', sp: k ? 2 : -2.4 });
    }
    ring(b, COP, [0, -0.08 * s, 0], 0.72 * s, g, { th: 0.9 });
    around(8, (a) => b.p('sphere', CY, [Math.cos(a) * 0.62 * s, 0.32 * s, Math.sin(a) * 0.62 * s], 0.07 * s, null, { parent: bell, glow: 2.2, shadow: false }), 0.2);
    around(tentN, (a, i) => {
      // two swinging joints per tentacle (upper/lower half) keeps it wavy but cheap
      const half = Math.ceil(segs / 2);
      let p = b.g([Math.cos(a) * 0.5 * s, -0.12 * s, Math.sin(a) * 0.5 * s], null, g);
      for (let k = 0; k < segs; k++) {
        if (k === 0 || k === half) {
          p = b.g([0, k ? -0.3 * s * half : 0, 0], null, p);
          b.a(p, 'swing', { ax: i % 2 ? 'x' : 'z', amp: 0.24, sp: 2.2, ph: i * 0.7 + k * 0.5 });
        }
        const last = k === segs - 1;
        const kk = k >= half ? k - half : k;
        b.p('sphere', last ? 0xe8fbff : 0x9fe9ff, [0, -0.15 * s - kk * 0.3 * s, 0], (0.23 - k * 0.035) * s, null, { parent: p, glow: last ? 2.4 : 0, gloss: !last, shadow: false });
      }
    });
    muzzles.push(muzzleAt(g, [0, 0, 0]));
    return g;
  };
  const yaw = b.g([0, y + 2.05, 0]);
  const big = L >= 3 ? 1.18 : 1;
  const main = jelly(yaw, [0, 0, 0], big, L >= 1 ? 7 : 6, L >= 1 ? 4 : 3, true);
  if (L >= 3) around(6, (a) => {
    const n = b.p('box', 0xe8fbff, [Math.cos(a) * 0.78 * big, -0.06, Math.sin(a) * 0.78 * big], 0.13, [45, 45, 0], { parent: main, glow: 2.6, shadow: false });
    b.a(n, 'pulse', { amp: 0.3, sp: 7, ph: a });
  });
  if (L >= 2) for (let i = 0; i < 4; i++) {
    const c = b.p('box', CY, [0, y + 2.0, 0], 0.22, [45, 45, 0], { glow: 2.2 });
    b.a(c, 'orbit', { r: 1.35, sp: 1.6, ph: i * 1.57, amp: 0.4 });
  }
  if (L >= 4) for (const sd of [-1, 1]) jelly(yaw, [sd * 1.35, -0.55, -0.2], 0.5, 4, 2, false);
  if (L >= 5) {
    const crown = b.g([0, 1.0 * big, 0], null, main);
    b.a(crown, 'spin', { sp: 1.5 });
    around(6, (a) => b.p('star4', 0xbff0ff, [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.24, [90, 0, 0], { parent: crown, glow: 2.5, shadow: false }));
    b.p('oct', 0xffffff, [0, 0.15, 0], 0.18, null, { parent: crown, glow: 3, shadow: false });
  }
  if (L >= 6) {
    const rg = b.g([0, y + 1.6, 0]);
    b.a(rg, 'spin', { sp: -0.8 });
    b.a(rg, 'wobble', { amp: 0.12, sp: 0.9 });
    ring(b, CY, [0, 0, 0], 1.55, rg, { thin: true, glow: 2.5, th: 2 });
    around(4, (a) => b.p('sphere', GOLD, [Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55], 0.16, null, { parent: rg, glow: 2, shadow: false }));
    goldTrim(b, y + 0.05, 0.9);
  }
  return { yaw, muzzles };
};

// ============================================================ STARFALL SAGE (humanoid)
T.sage = (b, L) => {
  const y = basePlat(b, 0x5b3fb8, 1.0, L);
  const IND = 0x6a5be0, IND2 = 0x4a3db0, HAT = 0x3d2f9a;
  const yaw = b.g([0, y + 0.55, 0]);
  b.a(yaw, 'bob', { amp: 0.18, sp: 1.3 });
  const R = orbMan(b, yaw, {
    s: 0.92, col: IND, limb: IND2, legs: false,
    arm: [[-62, 0, -18], [-14, 0, 22]],
    eye: { iris: 0x8ff0ff, irisGlow: 1.2, lid: IND2, lidTilt: -4 },
  });
  // comet tail instead of legs
  [0.5, 0.38, 0.26, 0.16].forEach((d, i) => {
    const t = orb(b, i % 2 ? IND2 : IND, [0, 0.72 - i * 0.28, -0.05 * i], d, R.up, i === 3 ? { glow: 1.6 } : {});
    b.a(t, 'float', { amp: 0.05, sp: 1.8 + i * 0.3 });
  });
  // hat
  const brim = L >= 2 ? 1.45 : 1.05;
  const hat = b.g([0, 0.3, -0.02], [-8, 0, 0], R.head);
  b.a(hat, 'swing', { ax: 'z', amp: 0.09, sp: 1.5 });
  b.p('cyl', HAT, [0, 0, 0], [brim, 0.06, brim], null, { parent: hat });
  ring(b, GOLD, [0, 0.08, 0], 0.37, hat, { th: 0.9 });
  const tip = b.g([0, 0.1, 0], null, hat);
  b.p('cone', HAT, [0, 0.55, -0.05], [0.72, 1.1, 0.72], [-6, 0, 0], { parent: tip });
  const bend = b.g([0, 1.05, -0.12], [-35, 0, 0], tip);
  b.a(bend, 'swing', { ax: 'x', amp: 0.15, sp: 1.9 });
  b.p('cone', HAT, [0, 0.2, 0], [0.32, 0.45, 0.32], null, { parent: bend });
  const st = b.p('star', GOLD, [0, 0.48, 0], 0.3, null, { parent: bend, glow: 2 });
  b.a(st, 'spin', { sp: 1.4 });
  // fire orb over left palm
  const fire = b.g([0, 0.35, 0], null, R.hands[0]);
  b.a(fire, 'float', { amp: 0.05, sp: 2.4 });
  const fo = b.p('sphere', 0xff9a3c, [0, 0, 0], 0.32, null, { parent: fire, glow: 3 });
  b.a(fo, 'pulse', { amp: 0.2, sp: 4 });
  b.p('sphere', 0xffe066, [0, 0, 0], 0.18, null, { parent: fire, glow: 3.4, shadow: false });
  b.a(R.shoulders[0], 'fidget', { ax: 'x', amp: -0.6, r: rnd(5, 8), dur: 1.2, idle: true });
  b.a(R.shoulders[1], 'swing', { ax: 'x', amp: 0.08, sp: 1.2 });
  if (L >= 3) {
    const staff = b.g([0, 0, 0], null, R.hands[1]);
    b.p('cyl8', 0x8a5a34, [0, 0.35, 0], [0.08, 2.3, 0.08], null, { parent: staff });
    ring(b, GOLD, [0, 1.42, 0], 0.12, staff, { th: 1 });
    const c = b.p('oct', 0xbfaaff, [0, 1.75, 0], [0.38, 0.62, 0.38], null, { parent: staff, glow: 2.4 });
    b.a(c, 'spin', { sp: 2 });
    around(3, (a) => {
      const m = b.p('star4', 0xffffff, [0, 1.75, 0], 0.1, null, { parent: staff, glow: 2.6, shadow: false });
      b.a(m, 'orbit', { r: 0.35, sp: 3, ph: a, amp: 0.1 });
    });
  }
  if (L >= 1) for (let i = 0; i < 3; i++) b.a(b.p('star4', GOLD, [0, y + 2.6, 0], 0.2, null, { glow: 2 }), 'orbit', { r: 1.35, sp: 1.1, ph: i * 2.1, amp: 0.25 });
  if (L >= 4) for (let k = 0; k < 2; k++) {
    const r = b.g([0, y + 2.3, 0], [80 - k * 30, k * 40, 0]);
    b.a(r, 'spin', { ax: 'z', sp: k ? 0.5 : -0.7 });
    ring(b, 0x9ff0ff, [0, 0, 0], 1.2 + k * 0.2, r, { rot: [0, 0, 0], thin: true, glow: 1.6, th: 1.5 });
    around(5, (a) => b.p('star4', 0xffffff, [Math.cos(a) * (1.2 + k * 0.2), Math.sin(a) * (1.2 + k * 0.2), 0], 0.12, null, { parent: r, glow: 2.5, shadow: false }));
  }
  if (L >= 5) {
    const cape = b.g([0, 2.0 * 0.92, -0.36], [12, 0, 0], R.up);
    b.a(cape, 'swing', { ax: 'x', amp: 0.1, sp: 1.6 });
    b.p('cone', 0x1a1850, [0, -0.75, 0], [1.3, 1.6, 0.3], null, { parent: cape });
    around(6, (a, i) => b.p('star4', 0xffffff, [Math.cos(a) * 0.35, -0.5 - (i % 3) * 0.3, -0.12], 0.09, null, { parent: cape, glow: 3, shadow: false }));
    ring(b, GOLD, [0, 0.22, 0], 0.44, R.torso, { th: 0.8, glow: 1.2 });
  }
  return { yaw, muzzles: [muzzleAt(yaw, [0, 3.4, 0])], noAim: false };
};
