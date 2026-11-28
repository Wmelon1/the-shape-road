// DEFENSE tower models (v1.1). Humanoids: Bulwark Golem, Gravity Monk. Turret: Skyguard Flak.
// Entities: Frost Wisp, Watcher Eye, Spike Weaver, Hex Breaker, Thorn Warden.
import { INK, GOLD, WHITE, IRON, IRON_D, STEEL, WOOD, TAU, R2D, rnd, around, orb, ring, muzzleAt, goldTrim, eyes, slitEyes, orbMan, basePlat, baseMech, baseRune } from './kit.js';

export const T = {};

// ============================================================ FROST WISP (entity)
T.frost = (b, L) => {
  const y = baseRune(b, 0x9fe8ff, 0.95, L);
  const ICE = 0xaeeaff, ICE2 = 0x7fd6ff, SNOW = 0xf4fbff;
  const cry = (parent, pos, sc, rot, o = {}) => b.p('oct', o.col ?? ICE2, pos, sc, rot, { parent, emissive: 0x3cc8ff, ei: 0.4, flat: true, ...o });
  const yaw = b.g([0, y + 1.8, 0]);
  b.a(yaw, 'bob', { amp: 0.14, sp: 1.5 });
  const body = b.g([0, 0, 0], null, yaw);
  b.a(body, 'wobble', { amp: 0.06, sp: 1.1 });
  b.p('ico1', ICE, [0, 0, 0], [1.15, 1.05, 1.05], null, { parent: body, emissive: 0x3cc8ff, ei: 0.28, flat: true });
  b.p('ico1', SNOW, [0, 0.4, -0.04], [0.98, 0.42, 0.92], null, { parent: body, soft: true });
  const fe = b.g([0, 0.02, 0.47], null, body);
  b.a(fe, 'blink', { r: rnd(3.5, 5.5) });
  for (const sd of [-1, 1]) {
    b.p('oct', 0x1a3a8a, [sd * 0.2, 0, 0], [0.13, 0.26, 0.07], [0, sd * 18, sd * 28], { parent: fe, gloss: true, shadow: false });
    b.p('sphere', 0xffffff, [sd * 0.2 + 0.03, 0.05, 0.04], 0.04, null, { parent: fe, glow: 1.8, shadow: false });
  }
  cry(body, [0, 0.78, -0.1], [0.22, 0.75, 0.22], [-8, 0, 0]);
  for (const sd of [-1, 1]) cry(body, [sd * 0.36, 0.64, -0.06], [0.18, 0.55, 0.18], [0, 0, -sd * 28]);
  // floating crystal hands
  for (const sd of [-1, 1]) {
    const hnd = b.g([sd * 0.85, -0.18, 0.15], null, yaw);
    b.a(hnd, 'float', { amp: 0.07, sp: 2, ph: sd });
    cry(hnd, [0, 0, 0], [0.26, 0.42, 0.26], [0, 0, sd * 20]);
    const fl = b.p('flake', SNOW, [0, 0.3, 0], 0.22, null, { parent: hnd, glow: 1.6, shadow: false });
    b.a(fl, 'spin', { ax: 'z', sp: 2 * sd });
  }
  // tail of crystals
  [[0.42, 0.52, -0.8], [0.3, 0.38, -1.2], [0.17, 0.24, -1.5]].forEach(([w, h, yy], i) => {
    const c = cry(yaw, [0, yy, -0.04 * i], [w, h, w], [180, 0, 0], i === 2 ? { glow: 1.8 } : {});
    b.a(c, 'float', { amp: 0.05, sp: 1.8 + i * 0.4 });
  });
  const flakes = L >= 1 ? 6 : 4;
  for (let i = 0; i < flakes; i++) {
    const f = b.p('flake', 0xe8fbff, [0, y + 1.5, 0], 0.32, null, { glow: 1.5, shadow: false });
    b.a(f, 'orbit', { r: 1.25, sp: 1.1, ph: (i / flakes) * TAU, amp: 0.35 });
  }
  if (L >= 2) {
    for (const sd of [-1, 1]) b.p('cone', WHITE, [sd * 0.1, -0.33, 0.43], [0.07, 0.16, 0.07], [180, 0, 0], { parent: body, shadow: false });
    const mist = ring(b, SNOW, [0, y + 0.75, 0], 0.65, null, { soft: true, th: 3, opacity: 0.55 });
    b.a(mist, 'pulse', { amp: 0.1, sp: 2 });
  }
  if (L >= 3) for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.5, 0.2, -0.35], null, yaw);
    b.a(w, 'flap', { ax: 'z', amp: 0.25, sp: 2.2, ph: sd > 0 ? 0 : Math.PI });
    for (let k = 0; k < 3; k++) cry(w, [sd * (0.35 + k * 0.08), 0.35 - k * 0.3, 0], [0.18, 0.85 - k * 0.2, 0.18], [0, 0, sd * (-55 + k * 30)], { col: 0xc8f4ff });
  }
  if (L >= 4) {
    const rg = b.g([0, y + 0.95, 0]);
    b.a(rg, 'spin', { sp: 0.7 });
    around(6, (a) => b.p('tet', ICE2, [Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2], 0.38, null, { parent: rg, flat: true }));
    ring(b, 0x3cc8ff, [0, -0.1, 0], 0.72, body, { thin: true, glow: 2.2, th: 2 });
  }
  if (L >= 5) {
    const crown = b.g([0, 1.25, 0], null, yaw);
    b.a(crown, 'spin', { sp: -0.8 });
    around(6, (a) => b.p('oct', 0xe8fbff, [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], [0.16, 0.5, 0.16], null, { parent: crown, glow: 2, shadow: false }));
    goldTrim(b, y + 0.05, 0.85);
  }
  return { yaw, muzzles: [muzzleAt(yaw, [0, 0, 0.3])] };
};

// ============================================================ BULWARK GOLEM (humanoid, stone)
T.golem = (b, L) => {
  const y = basePlat(b, 0x9fbf6a, 1.25, L);
  const ST = 0x8f887a, ST2 = 0xb3aa98, MOSS = 0x74a94a, RUNE = 0x6ff0d0;
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, {
    s: 1.08, bulk: 1.35, col: ST2, limb: ST, foot: ST, geo: 'dod', hs: 0.86, slit: true,
    eye: { col: RUNE, sep: 0.15 }, arm: [[-10, 0, -30], [-10, 0, 30]], handD: 0.66,
  });
  R.shoulders.forEach((sh) => b.a(sh, 'fireSwing', { ax: 'x', amp: -1.3 }));
  b.a(R.up, 'fidget', { ax: 'z', amp: 0.08, r: rnd(5, 7), dur: 1.4, idle: true });
  // chest plates + runes
  b.p('dod', ST, [0, 0.05, 0.28], [0.6, 0.5, 0.3], null, { parent: R.torso, flat: true });
  for (let k = 0; k < 3; k++) b.p('box', RUNE, [(k - 1) * 0.14, 0.05 + (k % 2) * 0.08, 0.44], [0.05, 0.16, 0.02], [0, 0, (k - 1) * 20], { parent: R.torso, glow: 2.2, shadow: false });
  // moss
  b.p('ico1', MOSS, [0.06, 0.3, -0.02], [0.6, 0.18, 0.55], null, { parent: R.head, flat: true });
  b.p('ico1', MOSS, [-0.1, 0.22, -0.05], [0.45, 0.14, 0.4], null, { parent: R.shoulders[0], flat: true, shadow: false });
  b.p('ico1', MOSS, [0.18, -0.25, -0.12], [0.4, 0.2, 0.3], null, { parent: R.torso, flat: true, shadow: false });
  if (L >= 1) R.shoulders.forEach((sh, i) => {
    const sd = i ? 1 : -1;
    const g = b.g([sd * 0.1, 0.34, 0], null, sh);
    b.a(g, 'float', { amp: 0.03, sp: 1.6 });
    b.p('dod', ST2, [0, 0, 0], [0.7, 0.55, 0.7], [0, 0, -sd * 12], { parent: g, flat: true });
    b.p('ico1', MOSS, [0, 0.26, 0], [0.5, 0.15, 0.45], null, { parent: g, flat: true, shadow: false });
  });
  if (L >= 2) {
    const sh = b.g([0.05, -0.12, 0.42], [0, -10, 0], R.hands[0]);
    b.a(sh, 'float', { amp: 0.03, sp: 1.4 });
    b.p('box', ST, [0, 0.2, 0], [0.95, 1.25, 0.18], null, { parent: sh });
    b.p('box', ST2, [0, 0.2, 0.08], [0.75, 1.05, 0.06], null, { parent: sh });
    const gem = b.p('oct', RUNE, [0, 0.25, 0.14], 0.28, null, { parent: sh, glow: 2 });
    b.a(gem, 'pulse', { amp: 0.15, sp: 2 });
  }
  if (L >= 3) {
    b.p('box', ST, [0, 0.2, 0.28], [0.62, 0.12, 0.2], [-12, 0, 0], { parent: R.head });
    for (const sd of [-1, 1]) {
      const hn = b.g([sd * 0.3, 0.25, -0.05], [0, 0, -sd * 35], R.head);
      b.p('cone', 0xe8dccb, [0, 0.28, 0], [0.18, 0.58, 0.18], null, { parent: hn });
      b.p('cone', 0xe8dccb, [sd * 0.08, 0.6, 0.05], [0.1, 0.25, 0.1], [0, 0, -sd * 30], { parent: hn, shadow: false });
    }
  }
  if (L >= 4) R.hands.forEach((hd) => {
    around(4, (a) => b.p('cone', 0xdfe6f2, [Math.cos(a) * 0.2, -0.05 + Math.sin(a) * 0.12, 0.3], [0.1, 0.28, 0.1], [90, 0, 0], { parent: hd, shadow: false }), 0.4);
  });
  if (L >= 5) {
    const heart = b.p('oct', RUNE, [0, 0.05, 0.42], 0.42, null, { parent: R.torso, glow: 3 });
    b.a(heart, 'pulse', { amp: 0.15, sp: 2.5 });
    around(5, (a) => b.p('oct', RUNE, [Math.cos(a) * 0.35, 0.3 + Math.sin(a) * 0.1, -0.35], [0.12, 0.4, 0.12], [-30, 0, 0], { parent: R.torso, glow: 1.6, shadow: false }), Math.PI);
  }
  return { yaw, muzzles: [muzzleAt(b.root, [0, y + 0.1, 0])], slam: true };
};

// ============================================================ SKYGUARD FLAK (turret)
T.flak = (b, L) => {
  const y = baseMech(b, 0xffd24a, 1.05, L);
  const TEAL = 0x3f6f73, TEAL2 = 0x5a8f92, YEL = 0xffd24a;
  b.p('cyl', TEAL, [0, y + 0.22, 0], [1.65, 0.44, 1.65]);
  around(12, (a, i) => b.p('box', i % 2 ? YEL : INK, [Math.cos(a) * 0.83, y + 0.22, Math.sin(a) * 0.83], [0.24, 0.42, 0.05], [0, -a * R2D + 90, 0], { shadow: false }));
  if (L >= 4) {
    b.p('hex', 0x2f5559, [0, y + 0.2, 0], [2.0, 0.42, 2.0], null, { flat: true });
    around(6, (a) => b.p('box', 0x6a7282, [Math.cos(a) * 0.95, y + 0.55, Math.sin(a) * 0.95], [0.6, 0.4, 0.1], [-15, -a * R2D + 90, 0]), Math.PI / 6);
  }
  const yaw = b.g([0, y + 0.45, 0]);
  b.p('sphere', TEAL2, [0, 0.25, -0.05], [1.2, 0.75, 1.15], null, { parent: yaw, gloss: true });
  b.p('cyl', TEAL, [0, 0.62, -0.15], [0.45, 0.1, 0.45], null, { parent: yaw });
  const face = b.g([0, 0.3, 0.5], [-10, 0, 0], yaw);
  b.p('box', 0x15191f, [0, 0, 0], [0.5, 0.14, 0.08], null, { parent: face, shadow: false });
  const lamps = b.g([0, 0, 0.04], null, face);
  b.a(lamps, 'blink', { r: rnd(3, 5) });
  for (const sd of [-1, 1]) b.p('box', YEL, [sd * 0.12, 0, 0], [0.1, 0.07, 0.03], null, { parent: lamps, glow: 2.6, shadow: false });
  const scan = b.g([0, 0.32, 0.05], null, yaw);
  b.a(scan, 'glance', { ax: 'x', amp: 0.25, sp: 0.5, idle: true });
  const pitch = b.g([0, 0, 0], [-40, 0, 0], scan);
  b.a(pitch, 'recoil', { ax: 'z', amp: 0.12 });
  const nb = L >= 2 ? 4 : 2;
  const muzzles = [];
  for (const sd of [-1, 1]) {
    b.p('box', TEAL, [sd * 0.62, 0, 0.05], [0.26, 0.38, 0.6], null, { parent: pitch });
    b.p('box', YEL, [sd * 0.62, 0.2, 0.05], [0.27, 0.04, 0.62], null, { parent: pitch, shadow: false });
  }
  for (let i = 0; i < nb; i++) {
    const x = (i % 2 ? 0.62 : -0.62) + (nb > 2 ? (i < 2 ? -0.09 : 0.09) : 0);
    const yy = nb > 2 ? (i < 2 ? 0.09 : -0.09) : 0;
    b.p('cyl8', IRON, [x, yy, 0.75], [0.11, 1.2, 0.11], [90, 0, 0], { parent: pitch });
    b.p('cyl8', 0x2a2e36, [x, yy, 1.32], [0.16, 0.16, 0.16], [90, 0, 0], { parent: pitch, shadow: false });
    b.p('cyl8', 0x5a6272, [x, yy, 0.5], [0.17, 0.3, 0.17], [90, 0, 0], { parent: pitch, shadow: false });
    muzzles.push(muzzleAt(pitch, [x, yy, 1.4]));
  }
  // ammo belts
  for (const sd of [-1, 1]) {
    b.p('box', TEAL, [sd * 0.75, 0.15, -0.35], [0.35, 0.35, 0.4], null, { parent: yaw });
    b.p('box', 0xe0b040, [sd * 0.7, 0.36, -0.15], [0.08, 0.05, 0.4], [20, 0, 0], { parent: yaw, shadow: false });
  }
  const mast = b.g([0, 0.6, -0.55], null, yaw);
  b.p('cyl8', IRON, [0, 0.35, 0], [0.06, 0.7, 0.06], null, { parent: mast, shadow: false });
  const radar = b.g([0, 0.75, 0], null, mast);
  b.a(radar, 'spin', { sp: L >= 1 ? 3 : 1.2 });
  b.p('box', WHITE, [0, 0, 0], [0.85, 0.3, 0.06], null, { parent: radar });
  b.p('box', YEL, [0, 0, 0.04], [0.6, 0.06, 0.02], null, { parent: radar, shadow: false });
  const bl = b.p('sphere', 0xff3a3a, [0, 0.22, 0], 0.07, null, { parent: radar, glow: 3 });
  b.a(bl, 'blink', { r: 1 });
  if (L >= 3) for (const sd of [-1, 1]) {
    const pod = b.g([sd * 1.0, 0.55, -0.05], [-25, 0, 0], yaw);
    b.p('box', 0xd8473a, [0, 0, 0], [0.38, 0.38, 0.6], null, { parent: pod });
    for (let k = 0; k < 4; k++) b.p('cone', WHITE, [(k % 2 ? 0.09 : -0.09), (k < 2 ? 0.09 : -0.09), 0.36], [0.1, 0.2, 0.1], [90, 0, 0], { parent: pod, shadow: false });
  }
  if (L >= 5) {
    const r2 = b.g([0, 1.15, 0], null, mast);
    b.a(r2, 'spin', { sp: -4 });
    b.p('box', YEL, [0, 0, 0], [0.6, 0.2, 0.05], null, { parent: r2 });
    b.p('cyl', 0xff3a3a, [0.62, 0, 2.2], [0.025, 3.2, 0.025], [90, 0, 0], { parent: pitch, glow: 2.4, opacity: 0.65, shadow: false });
    goldTrim(b, y + 0.45, 0.84);
  }
  return { yaw, muzzles };
};

// ============================================================ WATCHER EYE (entity)
T.eye = (b, L) => {
  const y = baseRune(b, 0xffd24a, 0.85, L);
  const LID = 0xa37cf0, LID2 = 0x7d58cf, TEAL = 0x2fb8a6;
  const yaw = b.g([0, y + 1.95, 0]);
  b.a(yaw, 'bob', { amp: 0.12, sp: 1.8 });
  const mkEye = (parent, s, main) => {
    const g = b.g([0, 0, 0], null, parent);
    orb(b, WHITE, [0, 0, 0], 1.35 * s, g);
    const look = b.g([0, 0, 0], null, g);
    b.a(look, 'glance', { ax: 'y', amp: 0.35, sp: 0.5, idle: true });
    const iris = b.g([0, 0, 0], null, look);
    b.a(iris, 'glance', { ax: 'x', amp: 0.2, sp: 0.6, idle: true });
    b.p('sphere', L >= 2 && main ? 0x46f0d8 : TEAL, [0, 0, 0.58 * s], [0.66 * s, 0.66 * s, 0.22 * s], null, { parent: iris, glow: L >= 2 && main ? 1.3 : 0, shadow: false });
    b.p('sphere', INK, [0, 0, 0.66 * s], [0.3 * s, 0.34 * s, 0.1 * s], null, { parent: iris, shadow: false });
    b.p('sphere', 0xffffff, [0.12 * s, 0.13 * s, 0.7 * s], 0.09 * s, null, { parent: iris, glow: 2, shadow: false });
    const up = b.g([0, 0, 0], [-34, 0, 0], g);
    b.a(up, 'fidget', { ax: 'x', amp: 0.75, r: rnd(3.5, 5.5), dur: 0.28 });
    b.p('hemi', LID, [0, 0, 0], 1.45 * s, null, { parent: up, gloss: true });
    const lo = b.g([0, 0, 0], [180 + 40, 0, 0], g);
    b.p('hemi', LID2, [0, 0, 0], 1.43 * s, null, { parent: lo, gloss: true });
    return { g, up };
  };
  const E = mkEye(yaw, 1, true);
  const muzzles = [muzzleAt(yaw, [0, 0, 0.75])];
  // dangling tendrils
  around(4, (a, i) => {
    let p = b.g([Math.cos(a) * 0.38, -0.55, Math.sin(a) * 0.38 - 0.1], null, yaw);
    for (let k = 0; k < 4; k++) {
      if (k % 2 === 0) {
        p = b.g([0, k ? -0.48 : 0, 0], null, p);
        b.a(p, 'swing', { ax: i % 2 ? 'x' : 'z', amp: 0.22, sp: 1.8, ph: i + k * 0.5 });
      }
      b.p('sphere', k === 3 ? GOLD : LID, [0, -0.12 - (k % 2) * 0.24, 0], 0.2 - k * 0.03, null, { parent: p, gloss: true, glow: k === 3 ? 1.6 : 0, shadow: false });
    }
  }, Math.PI / 4);
  if (L >= 1) for (let i = 0; i < 7; i++) b.p('cone', INK, [(i - 3) * 0.14, 0.7, 0.18], [0.05, 0.28, 0.05], [-20, 0, (i - 3) * -10], { parent: E.up, shadow: false });
  const rg = b.g([0, 0, 0], [90, 0, 0], yaw);
  b.a(rg, 'spin', { ax: 'z', sp: 0.8 });
  ring(b, GOLD, [0, 0, 0], 0.92, rg, { rot: [0, 0, 0], thin: true, glow: 1.4, th: 1.5 });
  around(4, (a) => b.p('tet', GOLD, [Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0], 0.16, null, { parent: rg, glow: 1.6, shadow: false }));
  if (L >= 2) {
    const ret = b.g([0, 0, 0.95], null, yaw);
    b.a(ret, 'spin', { ax: 'z', sp: -1.5 });
    ring(b, 0x46f0d8, [0, 0, 0], 0.32, ret, { rot: [0, 0, 0], thin: true, glow: 2, th: 1.5 });
    around(4, (a) => b.p('box', 0x46f0d8, [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0], [0.04, 0.14, 0.02], [0, 0, a * R2D + 90], { parent: ret, glow: 2.2, shadow: false }));
  }
  if (L >= 3) for (const sd of [-1, 1]) {
    const mini = b.g([sd * 1.25, 0.35, -0.1], null, yaw);
    b.a(mini, 'float', { amp: 0.14, sp: 2, ph: sd });
    mkEye(mini, 0.42, false);
    muzzles.push(muzzleAt(mini, [0, 0, 0.32]));
  }
  if (L >= 4) {
    const top = b.g([0, 1.15, 0], null, yaw);
    b.a(top, 'float', { amp: 0.06, sp: 1.7 });
    mkEye(top, 0.48, false);
    around(5, (a, i) => b.p('cone', GOLD, [(i - 2) * 0.17, 0.42, -0.05], [0.08, 0.34, 0.08], [0, 0, (i - 2) * -16], { parent: top, glow: 1.6, shadow: false }));
    goldTrim(b, y + 0.05, 0.75);
  }
  return { yaw, muzzles };
};

// ============================================================ SPIKE WEAVER (entity: spider)
T.spike = (b, L) => {
  const y = baseRune(b, 0xb26bff, 0.95, L);
  const PLUM = 0x6a4a8a, PLUM2 = 0x9468bd, LEG = 0x6a4a8a;
  const s = L >= 2 ? 1.12 : 1;
  const yaw = b.g([0, y + 0.78, 0]);
  const body = b.g([0, 0, 0], null, yaw);
  b.a(body, 'bob', { amp: 0.06, sp: 2.2 });
  const abd = b.g([0, 0.28 * s, -0.5 * s], null, body);
  b.a(abd, 'breathe', { amp: 0.04, sp: 2.2 });
  orb(b, PLUM, [0, 0, 0], [1.3 * s, 1.05 * s, 1.45 * s], abd);
  for (let k = 0; k < 2; k++) ring(b, PLUM2, [0, 0.05, -0.1 - k * 0.3], 0.55 - k * 0.12, abd, { rot: [0, 0, 0], th: 0.8 });
  orb(b, PLUM2, [0, 0.12 * s, 0.45 * s], [0.92 * s, 0.8 * s, 0.86 * s], body);
  for (const sd of [-1, 1]) {
    b.p('sphere', 0x1a1024, [sd * 0.17 * s, 0.24 * s, 0.82 * s], 0.2 * s, null, { parent: body, gloss: true, shadow: false });
    b.p('sphere', 0xffffff, [sd * 0.17 * s + 0.04, 0.29 * s, 0.9 * s], 0.05 * s, null, { parent: body, glow: 1.6, shadow: false });
    b.p('sphere', 0x1a1024, [sd * 0.33 * s, 0.36 * s, 0.7 * s], 0.11 * s, null, { parent: body, gloss: true, shadow: false });
  }
  for (let i = 0; i < 4; i++) b.p('sphere', 0xff6bd5, [(i - 1.5) * 0.13, 0.48 * s, 0.7 * s], 0.08, null, { parent: body, glow: 2.6, shadow: false });
  // 8 floaty legs
  for (let i = 0; i < 8; i++) {
    const sd = i < 4 ? -1 : 1, k = i % 4;
    const leg = b.g([sd * 0.42 * s, 0.05, (0.55 - k * 0.38) * s], [0, sd * (k - 1.5) * 18, 0], body);
    b.a(leg, 'swing', { ax: 'z', amp: 0.1, sp: 2.6, ph: i });
    b.a(leg, 'fidget', { ax: 'x', amp: -0.35, r: rnd(3, 6), dur: 0.35 });
    b.p('cyl8', LEG, [sd * 0.32, 0.22, 0], [0.09, 0.6, 0.09], [0, 0, sd * -55], { parent: leg, gloss: true });
    b.p('sphere', PLUM2, [sd * 0.6, 0.42, 0], 0.15, null, { parent: leg, gloss: true, shadow: false });
    b.p('cyl8', LEG, [sd * 0.78, 0.08, 0], [0.08, 0.7, 0.08], [0, 0, sd * 20], { parent: leg, gloss: true });
    b.p('cone', L >= 2 ? 0xdfe6f2 : PLUM2, [sd * 0.92, -0.32, 0], [0.12, 0.2, 0.12], [180, 0, sd * 20], { parent: leg, gloss: true, shadow: false });
  }
  const spikeCol = L >= 3 ? GOLD : 0xdfe6f2;
  const pods = L >= 1 ? 3 : 2;
  for (let i = 0; i < pods; i++) {
    const a = (i / Math.max(1, pods - 1) - 0.5) * 1.4;
    const pod = b.g([Math.sin(a) * 0.45 * s, 0.55 * s, -0.25 * s + Math.cos(a) * 0.05], null, abd);
    b.a(pod, 'float', { amp: 0.04, sp: 2.4 });
    orb(b, PLUM2, [0, 0, 0], 0.36, pod);
    around(5, (q) => b.p('cone', spikeCol, [Math.cos(q) * 0.16, 0.14, Math.sin(q) * 0.16], [0.07, 0.3, 0.07], [Math.sin(q) * 40, 0, -Math.cos(q) * 40], { parent: pod, glow: L >= 3 ? 1.2 : 0, shadow: false }));
  }
  if (L >= 3) for (let k = 0; k < 4; k++) b.p('cone', GOLD, [0, 0.52 * s, 0.25 - k * 0.25], [0.1, 0.3, 0.1], [-20, 0, 0], { parent: abd, glow: 1.2, shadow: false });
  if (L >= 4) for (const sd of [-1, 1]) {
    const f = b.g([sd * 0.18, -0.12 * s, 0.82 * s], null, body);
    b.a(f, 'fidget', { ax: 'z', amp: sd * 0.4, r: rnd(2.5, 4), dur: 0.4 });
    orb(b, PLUM, [0, 0, 0], 0.2, f);
    b.p('cone', WHITE, [sd * 0.04, -0.16, 0.06], [0.1, 0.36, 0.1], [160, 0, sd * 20], { parent: f, shadow: false });
  }
  if (L >= 5) {
    const crown = b.g([0, 0.6 * s, 0.4 * s], null, body);
    b.a(crown, 'spin', { sp: 1 });
    around(6, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3], [0.1, 0.32, 0.1], null, { parent: crown, glow: 1.6, shadow: false }));
    goldTrim(b, y + 0.05, 0.85);
  }
  return { yaw, muzzles: [abd] };
};

// ============================================================ GRAVITY MONK (humanoid)
T.gravity = (b, L) => {
  const y = basePlat(b, 0xd05cff, 1.05, L);
  const VO = 0x6a4ab0, VO2 = 0x4a3290, GL = 0xd05cff;
  const yaw = b.g([0, y + 0.35, 0]);
  b.a(yaw, 'bob', { amp: 0.16, sp: 1.1 });
  const R = orbMan(b, yaw, {
    s: 0.92, col: VO, limb: VO2, legs: false,
    arm: [[-68, 0, 26], [-68, 0, -26]],
    eye: { iris: 0xff9cf5, irisGlow: 1.1, lid: VO2, lidY: 0.2, lidTilt: 2 },
  });
  // lotus legs
  for (const sd of [-1, 1]) {
    const lg = orb(b, VO2, [sd * 0.3, 0.86, 0.18], [0.36, 0.3, 0.72], R.up, { rot: [0, -sd * 35, 0] });
    b.a(lg, 'float', { amp: 0.02, sp: 1.6 });
    b.p('hemi', VO, [-sd * 0.18, 0.82, 0.42], [0.32, 0.26, 0.42], [0, sd * 50, 0], { parent: R.up, gloss: true });
  }
  ring(b, VO2, [0, 0.4, -0.02], 0.3, R.torso, { th: 1.2 });
  b.p('sphere', GL, [0, 0.3, 0.36], [0.1, 0.1, 0.05], null, { parent: R.head, glow: 2, shadow: false });
  const seat = b.p('ring', GL, [0, 0.42, 0], 1.7, null, { parent: R.up, glow: 1.4, shadow: false });
  b.a(seat, 'spin', { sp: 0.6 });
  // void orb held between the palms
  const vo = b.g([0, 1.38, 0.82], null, R.up);
  b.a(vo, 'float', { amp: 0.05, sp: 1.6 });
  const vs = L >= 3 ? 1.2 : 1;
  b.p('sphere', 0x140a26, [0, 0, 0], 0.5 * vs, null, { parent: vo });
  const rim = b.p('sphere', GL, [0, 0, 0], 0.62 * vs, null, { parent: vo, glow: 1.4, opacity: 0.28 });
  b.a(rim, 'pulse', { amp: 0.12, sp: 3 });
  const vr = b.g([0, 0, 0], [70, 0, 0], vo);
  b.a(vr, 'spin', { ax: 'z', sp: 2.5 });
  ring(b, GL, [0, 0, 0], 0.42 * vs, vr, { rot: [0, 0, 0], thin: true, glow: 2.2, th: 1.6 });
  R.shoulders.forEach((sh, i) => b.a(sh, 'swing', { ax: 'z', amp: 0.04, sp: 1.6, ph: i * Math.PI }));
  // floating pebbles orbiting
  for (let i = 0; i < 4; i++) {
    const p = b.p('dod', 0x8a7ab0, [0, y + 1.4, 0], 0.22, null, { flat: true, shadow: false });
    b.a(p, 'orbit', { r: 1.35, sp: 0.7, ph: i * 1.57, amp: 0.45 });
  }
  if (L >= 1) {
    const r = b.g([0, y + 1.9, 0], [70, 0, 15]);
    b.a(r, 'spin', { ax: 'z', sp: 0.9 });
    ring(b, GL, [0, 0, 0], 1.45, r, { rot: [0, 0, 0], thin: true, glow: 2, th: 1.6 });
  }
  if (L >= 2) {
    const disk = b.g([0, 0, 0], [80, 0, 0], vo);
    b.a(disk, 'spin', { ax: 'z', sp: 2 });
    around(10, (a) => b.p('tet', 0xff9cf5, [Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0], 0.13, null, { parent: disk, glow: 2, shadow: false }));
  }
  if (L >= 3) around(8, (a) => b.p('cone', 0x2e1a55, [Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0], [0.1, 0.34, 0.1], [0, 0, a * R2D - 90], { parent: vo, shadow: false }));
  if (L >= 4) {
    const halo = b.g([0, 0.15, -0.42], null, R.head);
    b.a(halo, 'spin', { ax: 'z', sp: 0.5 });
    ring(b, 0xffe9ff, [0, 0, 0], 0.62, halo, { rot: [0, 0, 0], thin: true, glow: 1.6, th: 1.2 });
    around(8, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0], [0.08, 0.22, 0.08], [0, 0, a * R2D - 90], { parent: halo, glow: 1.6, shadow: false }));
    goldTrim(b, y + 0.05, 0.92);
  }
  return { yaw, muzzles: [vo] };
};

// ============================================================ HEX BREAKER (entity: mask spirit)
T.hex = (b, L) => {
  const y = baseRune(b, 0xb26bff, 0.95, L);
  const MASK = L >= 2 ? 0xb3a5c4 : 0xcfc6da, DARK = 0x3a2850, PUR = 0xb26bff;
  const yaw = b.g([0, y + 1.9, 0]);
  b.a(yaw, 'bob', { amp: 0.13, sp: 1.4 });
  const head = b.g([0, 0, 0], null, yaw);
  b.a(head, 'wobble', { amp: 0.05, sp: 1.3 });
  // hood
  b.p('hemi', DARK, [0, 0.05, -0.12], [1.45, 1.6, 1.35], [-90, 0, 0], { parent: head, gloss: true, side: 2 });
  // mask
  orb(b, MASK, [0, 0, 0.18], [1.05, 1.3, 0.5], head);
  b.p('box', 0x9a8fae, [0, 0.28, 0.42], [0.78, 0.1, 0.12], null, { parent: head });
  const eg = b.g([0, 0.1, 0.42], null, head);
  b.a(eg, 'blink', { r: rnd(3, 5) });
  for (const sd of [-1, 1]) {
    b.p('sphere', INK, [sd * 0.2, 0, 0], [0.3, 0.2, 0.08], [0, 0, sd * 12], { parent: eg, shadow: false });
    b.p('box', PUR, [sd * 0.2, 0, 0.03], [0.18, 0.06, 0.03], [0, 0, sd * 12], { parent: eg, glow: 3, shadow: false });
  }
  for (let k = 0; k < 3; k++) b.p('box', PUR, [(k - 1) * 0.14, -0.32, 0.42], [0.06, 0.14, 0.02], null, { parent: head, glow: 2.4, shadow: false });
  for (const sd of [-1, 1]) {
    b.p('box', PUR, [sd * 0.34, -0.08, 0.36], [0.03, 0.22, 0.02], [0, sd * 25, 0], { parent: head, glow: 2, shadow: false });
    const hn = b.g([sd * 0.42, 0.5, -0.05], [0, 0, -sd * 30], head);
    b.p('cone', 0x9a8fae, [0, 0.25, 0], [0.18, 0.55, 0.18], null, { parent: hn });
    b.p('cone', 0x9a8fae, [sd * 0.06, 0.55, 0], [0.1, 0.25, 0.1], [0, 0, -sd * 35], { parent: hn, shadow: false });
  }
  // wisp tail
  [0.6, 0.44, 0.3, 0.18].forEach((d, i) => {
    const t = orb(b, i === 3 ? PUR : DARK, [0, -0.75 - i * 0.3, -0.15 - i * 0.05], d, yaw, i === 3 ? { glow: 1.8 } : {});
    b.a(t, 'float', { amp: 0.05, sp: 1.7 + i * 0.3 });
  });
  // floating hands
  for (const sd of [-1, 1]) {
    const hd = b.g([sd * 0.95, -0.35, 0.35], null, yaw);
    b.a(hd, 'float', { amp: 0.08, sp: 1.8, ph: sd });
    b.a(hd, 'fidget', { ax: 'y', amp: 0.35, prop: 'pos', r: rnd(4, 6), dur: 0.9, idle: true });
    orb(b, DARK, [0, 0, 0], 0.36, hd);
    around(3, (a) => b.p('cone', DARK, [Math.cos(a) * 0.12, 0.18, Math.sin(a) * 0.1 + 0.05], [0.07, 0.22, 0.07], [20, 0, 0], { parent: hd, shadow: false }), 0.3);
    const rr = ring(b, PUR, [0, 0, 0], 0.24, hd, { thin: true, glow: 2.2, th: 1.5 });
    b.a(rr, 'spin', { ax: 'z', sp: 2 * sd });
  }
  if (L >= 1) {
    const rg = b.g([0, y + 1.3, 0]);
    b.a(rg, 'spin', { sp: -1.2 });
    around(6, (a) => b.p('box', PUR, [Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15], [0.14, 0.3, 0.04], [0, -a * R2D + 90, 0], { parent: rg, glow: 2.2, shadow: false }));
  }
  if (L >= 2) {
    const co = b.p('sphere', 0x8a2be2, [0, 1.1, 0], 0.42, null, { parent: yaw, glow: 2.2 });
    b.a(co, 'pulse', { amp: 0.15, sp: 3 });
    around(4, (a) => {
      const sm = b.p('sphere', 0x2a1a3a, [0, 1.1, 0], 0.16, null, { parent: yaw, soft: true, shadow: false });
      b.a(sm, 'orbit', { r: 0.4, sp: 2.2, ph: a, amp: 0.15 });
    });
  }
  if (L >= 3) for (let i = 0; i < 3; i++) {
    const p = b.p('hex', 0x7a5aa8, [0, y + 1.6, 0], [0.62, 0.08, 0.62], [90, 0, 0], { flat: true });
    b.a(p, 'orbit', { r: 1.5, sp: 1, ph: i * 2.1, amp: 0.5 });
  }
  if (L >= 4) {
    const te = b.g([0, 0.42, 0.44], null, head);
    b.p('sphere', WHITE, [0, 0, 0], [0.22, 0.28, 0.1], null, { parent: te, shadow: false });
    b.p('sphere', PUR, [0, 0, 0.04], [0.12, 0.16, 0.04], null, { parent: te, glow: 3, shadow: false });
    around(5, (a, i) => b.p('cone', GOLD, [(i - 2) * 0.18, 0.78, -0.05], [0.08, 0.32, 0.08], [0, 0, (i - 2) * -14], { parent: head, glow: 1.6, shadow: false }));
    goldTrim(b, y + 0.05, 0.85);
  }
  return { yaw, muzzles: [muzzleAt(head, [0, 0.1, 0.6])] };
};

// ============================================================ THORN WARDEN (entity: bramble beast)
T.thorn = (b, L) => {
  const y = baseRune(b, 0x6ecb4a, 1.05, L);
  const LEAF = 0x5fb84a, LEAF2 = 0x4f9e35, BARK = 0x7a5030, BARK2 = 0x9a6a44;
  const body = b.g([0, y, 0]);
  b.a(body, 'hop', { amp: 0.18, r: rnd(5, 7), dur: 0.5 });
  // stubby log legs
  for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    const lg = b.g([sx * 0.55, 0, sz * 0.45], null, body);
    b.a(lg, 'float', { amp: 0.02, sp: 2 });
    b.p('cyl8', BARK, [0, 0.24, 0], [0.36, 0.42, 0.36], null, { parent: lg });
    b.p('cyl8', BARK2, [0, 0.46, 0], [0.32, 0.02, 0.32], null, { parent: lg, shadow: false });
  }
  const torso = b.g([0, 1.22, 0], null, body);
  b.a(torso, 'breathe', { amp: 0.03, sp: 1.6 });
  b.p('ico1', LEAF2, [0, 0, 0], [1.75, 1.45, 1.6], null, { parent: torso, flat: true });
  around(6, (a, i) => b.p('ico1', i % 2 ? LEAF : 0x6cc850, [Math.cos(a) * 0.6, 0.45 + (i % 2) * 0.1, Math.sin(a) * 0.5 - 0.1], 0.62, null, { parent: torso, flat: true }));
  b.p('ico1', LEAF, [0, 0.72, -0.1], 0.7, null, { parent: torso, flat: true });
  // wooden face mask
  const face = b.g([0, -0.05, 0.72], null, torso);
  b.a(face, 'glance', { ax: 'y', amp: 0.3, sp: 0.35, idle: true });
  orb(b, BARK2, [0, 0, 0], [0.95, 0.72, 0.32], face);
  const te = b.g([0, 0.06, 0.13], null, face);
  b.a(te, 'blink', { r: rnd(4, 6) });
  for (const sd of [-1, 1]) {
    b.p('sphere', 0x2a160a, [sd * 0.2, 0, 0], [0.2, 0.15, 0.06], [0, 0, sd * 10], { parent: te, shadow: false });
    const em = b.p('sphere', 0xffb020, [sd * 0.2, -0.01, 0.025], [0.09, 0.07, 0.03], null, { parent: te, glow: 2.6, shadow: false });
    b.a(em, 'pulse', { amp: 0.15, sp: 2.2, ph: sd });
  }
  b.p('box', 0x4a2e1a, [0, -0.2, 0.15], [0.26, 0.05, 0.03], null, { parent: face, shadow: false });
  // antlers
  for (const sd of [-1, 1]) {
    const an = b.g([sd * 0.42, 0.75, -0.05], [0, 0, -sd * 28], torso);
    b.a(an, 'swing', { ax: 'z', amp: 0.05, sp: 1.3, ph: sd });
    b.p('cyl8', BARK, [0, 0.35, 0], [0.1, 0.7, 0.1], null, { parent: an });
    b.p('cyl8', BARK, [sd * 0.14, 0.55, 0], [0.07, 0.36, 0.07], [0, 0, -sd * 40], { parent: an, shadow: false });
    b.p('cyl8', BARK, [-sd * 0.1, 0.45, 0], [0.06, 0.28, 0.06], [0, 0, sd * 40], { parent: an, shadow: false });
    b.p('leaf', LEAF, [sd * 0.2, 0.74, 0], [0.3, 0.3, 1], [0, 0, -sd * 30], { parent: an, shadow: false });
    // leaf ears
    const ear = b.g([sd * 0.88, 0.1, 0.2], null, torso);
    b.a(ear, 'flap', { ax: 'z', amp: 0.2, sp: 2.2, ph: sd });
    b.p('leaf', LEAF, [sd * 0.25, 0, 0], [0.42, 0.62, 1.2], [0, 0, sd * 70], { parent: ear });
  }
  if (L >= 1) around(8, (a) => b.p('leaf', 0x7ad85a, [Math.cos(a) * 0.38, 1.05, Math.sin(a) * 0.32 - 0.1], [0.3, 0.5, 1], [-Math.sin(a) * 30, -a * R2D + 90, 0], { parent: torso, shadow: false }));
  if (L >= 2) around(5, (a) => b.p('box', BARK, [Math.cos(a) * 0.84, -0.1, Math.sin(a) * 0.74], [0.42, 0.62, 0.12], [0, -a * R2D + 90, 0], { parent: torso }), Math.PI * 0.6);
  if (L >= 3) around(6, (a, i) => {
    const f = b.g([Math.cos(a) * 0.5, 0.95, Math.sin(a) * 0.42 - 0.1], null, torso);
    b.a(f, 'spin', { sp: 0.6 });
    const pc = [0xff9ec7, 0xffe066, 0xffffff][i % 3];
    around(5, (q) => b.p('sphere', pc, [Math.cos(q) * 0.09, 0, Math.sin(q) * 0.09], [0.12, 0.04, 0.12], null, { parent: f, shadow: false }));
    b.p('sphere', 0xffb020, [0, 0.02, 0], 0.07, null, { parent: f, shadow: false });
  });
  if (L >= 4) {
    around(10, (a, i) => b.p('cone', 0xe8dccb, [Math.cos(a) * 0.82, -0.3 + (i % 2) * 0.45, Math.sin(a) * 0.72], [0.12, 0.42, 0.12], [Math.sin(a) * 70, 0, -Math.cos(a) * 70], { parent: torso }));
    goldTrim(b, 0.1, 0.9, body);
  }
  return { yaw: body, muzzles: [torso], noAim: true };
};
