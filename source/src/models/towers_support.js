// SUPPORT tower models (v1.1). Free-form buildings and orb-folk: Harvester Mill, War Drummer,
// Beacon Spire, Commander, Shape Vault, Forge Smith, Mender Lantern, Clover Idol.
import { INK, GOLD, WHITE, IRON, IRON_D, WOOD, WOOD_D, STONE, STONE_D, TAU, R2D, rnd, around, orb, ring, muzzleAt, goldTrim, eyes, orbMan, basePlat, baseWood } from './kit.js';

export const T = {};

// ============================================================ HARVESTER MILL
T.mill = (b, L) => {
  const y = baseWood(b, 0xffd24a, 1.25, L);
  const PLAST = 0xf3ead8, ROOF = L >= 5 ? GOLD : 0xc24a3a, gold = L >= 5;
  // stone footing + plaster tower
  b.p('frustum4', STONE_D, [0, y + 0.25, 0], [1.7, 0.5, 1.7], null, { flat: true });
  b.p('frustum4', PLAST, [0, y + 1.4, 0], [1.45, 1.9, 1.45], null, { flat: true });
  for (let k = 0; k < 2; k++) b.p('frustum4', WOOD_D, [0, y + 0.95 + k * 0.85, 0], [1.42 - k * 0.15, 0.06, 1.42 - k * 0.15], null, { flat: true, shadow: false });
  // door + windows with warm light
  b.p('box', WOOD, [0, y + 0.42, 0.62], [0.42, 0.66, 0.08]);
  b.p('cyl', WOOD, [0, y + 0.75, 0.62], [0.42, 0.08, 0.42], [90, 0, 0], { shadow: false });
  b.p('sphere', GOLD, [0.12, y + 0.42, 0.67], 0.05, null, { shadow: false });
  for (const [x, yy, z, ry] of [[0, 1.55, 0.53, 0], [0.5, 1.15, 0, 90], [-0.5, 1.15, 0, -90]]) {
    const w = b.g([x, y + yy, z], [0, ry, 0]);
    b.p('box', WOOD_D, [0, 0, 0], [0.32, 0.34, 0.05], null, { parent: w, shadow: false });
    const lt = b.p('box', 0xffc860, [0, 0, 0.02], [0.24, 0.26, 0.03], null, { parent: w, glow: 1.6, shadow: false });
    b.a(lt, 'pulse', { amp: 0.06, sp: 2, ph: x });
    b.p('box', WOOD_D, [0, 0, 0.04], [0.03, 0.26, 0.02], null, { parent: w, shadow: false });
  }
  // roof
  b.p('pyr', ROOF, [0, y + 2.75, 0], [1.6, 1.05, 1.6], null, { flat: true, glow: gold ? 1.1 : 0 });
  b.p('box', WOOD_D, [0, y + 2.25, 0], [1.25, 0.08, 1.25], null, { shadow: false });
  b.p('sphere', gold ? 0xffffff : GOLD, [0, y + 3.35, 0], 0.16, null, { glow: gold ? 2 : 0 });
  // sails
  const hub = b.g([0, y + 2.1, 0.72]);
  b.a(hub, 'spin', { ax: 'z', sp: 1.4 });
  const nb = L >= 1 ? 6 : 4;
  for (let i = 0; i < nb; i++) {
    const arm = b.g([0, 0, 0], [0, 0, (i / nb) * 360], hub);
    b.p('box', WOOD_D, [0, 0.95, 0], [0.1, 1.9, 0.08], null, { parent: arm });
    b.p('box', gold ? 0xffe9a0 : 0xf7f2e6, [0.25, 1.15, 0.02], [0.4, 1.35, 0.03], null, { parent: arm, glow: gold ? 1.1 : 0 });
    for (let k = 0; k < 3; k++) b.p('box', WOOD_D, [0.25, 0.65 + k * 0.45, 0.04], [0.42, 0.03, 0.02], null, { parent: arm, shadow: false });
  }
  b.p('cyl', WOOD_D, [0, 0, -0.08], [0.36, 0.26, 0.36], [90, 0, 0], { parent: hub });
  b.p('sphere', gold ? GOLD : 0xc24a3a, [0, 0, 0.08], 0.2, null, { parent: hub, shadow: false });
  // wheat patch + fence + sacks
  for (let i = 0; i < 8; i++) {
    const w = b.g([-1.0 + (i % 4) * 0.2, y, -0.55 - Math.floor(i / 4) * 0.3]);
    b.a(w, 'swing', { ax: 'z', amp: 0.12, sp: 1.6, ph: i * 0.6 });
    b.p('cyl8', 0x9bbd3a, [0, 0.25, 0], [0.03, 0.5, 0.03], null, { parent: w, shadow: false });
    b.p('capsule', gold ? GOLD : 0xe8c35a, [0, 0.55, 0], [0.09, 0.12, 0.09], null, { parent: w, shadow: false, glow: gold ? 1.2 : 0 });
  }
  for (let i = 0; i < 4; i++) b.p('box', WOOD, [-1.15 + i * 0.3, y + 0.2, -1.05], [0.06, 0.38, 0.06], null, { shadow: false });
  b.p('box', WOOD_D, [-0.7, y + 0.28, -1.05], [0.95, 0.05, 0.04], null, { shadow: false });
  for (const [x, z] of [[0.55, 0.85], [0.8, 0.65]]) b.p('sphere', 0xd8c49a, [x, y + 0.2, z], [0.34, 0.42, 0.3], null, { soft: true });
  if (L >= 2) {
    b.p('cyl', 0xd8c49a, [1.15, y + 0.85, -0.5], [0.7, 1.7, 0.7]);
    for (let k = 0; k < 3; k++) ring(b, WOOD_D, [1.15, y + 0.3 + k * 0.55, -0.5], 0.36, null, { th: 0.6 });
    b.p('cone', ROOF, [1.15, y + 1.95, -0.5], [0.85, 0.55, 0.85], null, { glow: gold ? 1.1 : 0 });
  }
  if (L >= 3) {
    for (let i = 0; i < 7; i++) b.p('cyl', GOLD, [-0.95 + (i % 3) * 0.27, y + 0.06 + Math.floor(i / 3) * 0.08, 0.85], [0.24, 0.07, 0.24], null, { glow: 1.2, shadow: false });
    const coin = b.p('cyl', GOLD, [-0.68, y + 0.75, 0.85], [0.34, 0.06, 0.34], [90, 0, 0], { glow: 1.6 });
    b.a(coin, 'spin', { ax: 'y', sp: 2.5 });
    b.a(coin, 'bob', { amp: 0.1, sp: 2 });
  }
  if (L >= 4) {
    b.p('box', 0x4fa8ff, [-1.25, y + 0.15, 0.3], [0.35, 0.2, 1.1], null, { glow: 0.9 });
    const wheel = b.g([-1.22, y + 0.65, 0.3]);
    b.a(wheel, 'spin', { ax: 'x', sp: 1.4 });
    b.p('torus', WOOD_D, [0, 0, 0], [1.0, 1.0, 1.4], [0, 90, 0], { parent: wheel });
    around(8, (a) => b.p('box', WOOD, [0, Math.cos(a) * 0.45, Math.sin(a) * 0.45], [0.28, 0.05, 0.28], [-a * R2D, 0, 0], { parent: wheel }));
  }
  if (L >= 5) {
    b.p('cyl8', WOOD_D, [0, y + 3.8, 0], [0.04, 0.8, 0.04]);
    const flag = b.p('box', GOLD, [0.25, y + 4.05, 0], [0.45, 0.28, 0.03], null, { glow: 1.4 });
    b.a(flag, 'swing', { ax: 'y', amp: 0.4, sp: 4 });
  }
  return { yaw: b.g(), muzzles: [hub], noAim: true };
};

// ============================================================ WAR DRUMMER (orb-folk)
T.drum = (b, L) => {
  const y = basePlat(b, 0xff7a3c, 1.0, L);
  const OR = 0xff8a4a, OR2 = 0xe2622c, RED = 0xd8473a;
  const yaw = b.g([0, y, -0.2]);
  const R = orbMan(b, yaw, {
    s: 0.88, col: OR, limb: OR2, foot: 0x8a3a20,
    arm: [[-70, 0, 18], [-70, 0, -18]],
    eye: { iris: 0xffb020, lid: OR2, lidTilt: -10 },
  });
  b.a(R.root, 'hop', { amp: 0.07, r: 0.5, dur: 0.25 });
  R.shoulders.forEach((sh, i) => b.a(sh, 'drum', { ax: 'x', amp: -0.6, sp: 6, ph: i * Math.PI / 2 }));
  b.a(R.head, 'fidget', { ax: 'x', amp: 0.15, r: 0.5, dur: 0.25 });
  R.hands.forEach((hd) => {
    b.p('cyl8', WOOD, [0, -0.08, 0.32], [0.06, 0.7, 0.06], [70, 0, 0], { parent: hd, shadow: false });
    b.p('sphere', WHITE, [0, -0.2, 0.64], 0.13, null, { parent: hd, shadow: false });
  });
  // the big war drum (on a stand, does not bob with the drummer)
  const drum = b.g([0, 0.62, 0.95], [24, 0, 0], yaw);
  b.p('cyl', RED, [0, 0, 0], [1.15, 0.6, 1.15], null, { parent: drum });
  const skin = b.p('cyl', 0xf4ead2, [0, 0.31, 0], [1.08, 0.04, 1.08], null, { parent: drum, shadow: false });
  b.a(skin, 'drum', { ax: 'x', amp: 0.04, sp: 6 });
  ring(b, GOLD, [0, 0.28, 0], 0.57, drum, { th: 0.8 });
  ring(b, GOLD, [0, -0.28, 0], 0.57, drum, { th: 0.8 });
  around(8, (a, i) => b.p('box', 0xf4ead2, [Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58], [0.03, 0.5, 0.03], [0, -a * R2D, i % 2 ? 22 : -22], { parent: drum, shadow: false }));
  for (const sd of [-1, 1]) b.p('cyl8', WOOD_D, [sd * 0.45, -0.45, 0.1], [0.06, 0.5, 0.06], [0, 0, sd * 12], { parent: drum, shadow: false });
  // rising beat notes
  for (let i = 0; i < 3; i++) {
    const n = b.g([(i - 1) * 0.5, 2.6, 0.6], null, yaw);
    b.a(n, 'hop', { amp: 0.6, r: 1.6, dur: 1.2 });
    b.a(n, 'pulse', { amp: 0.25, sp: 6 });
    b.p('sphere', 0xffe066, [0, 0, 0], [0.16, 0.12, 0.1], null, { parent: n, glow: 2, shadow: false });
    b.p('box', 0xffe066, [0.07, 0.17, 0], [0.03, 0.32, 0.03], null, { parent: n, glow: 2, shadow: false });
  }
  if (L >= 1) {
    const sd2 = b.g([-0.95, 0.75, 0.55], [25, 0, 18], yaw);
    b.p('cyl', 0xe8c07a, [0, 0, 0], [0.6, 0.45, 0.6], null, { parent: sd2 });
    b.p('cyl', 0xf4ead2, [0, 0.23, 0], [0.56, 0.03, 0.56], null, { parent: sd2, shadow: false });
    ring(b, RED, [0, 0.2, 0], 0.3, sd2, { th: 0.6 });
  }
  if (L >= 2) {
    ring(b, RED, [0, 0.16, 0], 0.37, R.head, { th: 1.2 });
    let t = R.head;
    for (let k = 0; k < 2; k++) {
      t = b.g([0, k ? -0.14 : 0.12, k ? -0.12 : -0.42], null, t);
      b.a(t, 'swing', { ax: 'x', amp: 0.35, sp: 6, ph: k });
      b.p('box', RED, [0, -0.07, 0], [0.08, 0.16, 0.05], null, { parent: t, shadow: false });
    }
  }
  if (L >= 3) for (const sd of [-1, 1]) {
    const c = b.g([sd * 1.1, 1.9, 0.3], null, yaw);
    b.a(c, 'drum', { ax: 'z', amp: -sd * 0.5, sp: 3 });
    b.p('cyl', GOLD, [-sd * 0.05, 0, 0], [0.62, 0.04, 0.62], [0, 0, 90], { parent: c, glow: 1.3 });
    b.p('sphere', GOLD, [0, 0, 0], 0.1, null, { parent: c });
  }
  if (L >= 4) {
    const pole = b.g([0.55, 0, -0.55], null, yaw);
    b.p('cyl8', WOOD_D, [0, 1.8, 0], [0.06, 3.6, 0.06], null, { parent: pole });
    b.p('cone', GOLD, [0, 3.7, 0], [0.14, 0.3, 0.14], null, { parent: pole, glow: 1.3 });
    const fl = b.g([0.04, 3.2, 0], null, pole);
    b.a(fl, 'swing', { ax: 'y', amp: 0.35, sp: 2.6 });
    b.p('box', RED, [0.5, 0, 0], [0.95, 0.65, 0.03], null, { parent: fl });
    b.p('star', GOLD, [0.5, 0, 0.03], 0.36, null, { parent: fl, glow: 1.4, shadow: false });
  }
  return { yaw: b.g(), muzzles: [drum], noAim: true };
};

// ============================================================ BEACON SPIRE (lighthouse)
T.beacon = (b, L) => {
  const y = basePlat(b, 0x4fc3ff, 1.0, L);
  const RED = 0xd8473a;
  // rocks
  around(5, (a, i) => b.p('dod', i % 2 ? STONE : STONE_D, [Math.cos(a) * 0.8, y + 0.1, Math.sin(a) * 0.8], 0.35 + (i % 3) * 0.08, null, { flat: true }), 0.4);
  const tall = L >= 1 ? 1 : 0;
  const bands = 3 + tall;
  let h = y;
  for (let i = 0; i < bands; i++) {
    const r0 = 0.62 - i * 0.07;
    b.p('frustum', i % 2 ? RED : WHITE, [0, h + 0.4, 0], [r0 * 2, 0.8, r0 * 2]);
    h += 0.8;
  }
  b.p('box', WOOD_D, [0, y + 0.3, 0.6], [0.3, 0.5, 0.06], null, { shadow: false });
  for (let i = 1; i < bands; i++) b.p('box', 0xffd27a, [0, y + 0.4 + i * 0.8, 0.6 - i * 0.07], [0.16, 0.22, 0.04], null, { glow: 1.6, shadow: false });
  // gallery deck + railing
  b.p('cyl', IRON_D, [0, h + 0.05, 0], [1.3, 0.1, 1.3]);
  around(10, (a) => b.p('cyl8', IRON, [Math.cos(a) * 0.6, h + 0.25, Math.sin(a) * 0.6], [0.03, 0.32, 0.03], null, { shadow: false }));
  ring(b, IRON, [0, h + 0.4, 0], 0.6, null, { th: 0.5 });
  // lamp room
  const lampY = h + 0.55;
  b.p('cyl', 0xfff3b0, [0, lampY, 0], [0.75, 0.7, 0.75], null, { glow: 1.2, opacity: 0.6 });
  const lamp = b.p('sphere', 0xfff3b0, [0, lampY, 0], 0.42, null, { glow: 3.2 });
  b.a(lamp, 'pulse', { amp: 0.1, sp: 3 });
  around(6, (a) => b.p('box', IRON_D, [Math.cos(a) * 0.38, lampY, Math.sin(a) * 0.38], [0.05, 0.7, 0.05], null, { shadow: false }));
  b.p('cone', RED, [0, lampY + 0.62, 0], [0.95, 0.55, 0.95]);
  b.p('sphere', GOLD, [0, lampY + 0.98, 0], 0.14, null, { glow: 1.2 });
  // rotating light beams
  const beams = b.g([0, lampY, 0]);
  b.a(beams, 'spin', { sp: 1.2 });
  for (const sd of [-1, 1]) b.p('cone', 0xfff3b0, [sd * 1.4, 0, 0], [0.5, 2.4, 0.5], [0, 0, sd * 90], { parent: beams, glow: 1.2, opacity: 0.32, shadow: false });
  if (L >= 2) {
    const lr = b.g([0, lampY, 0]);
    b.a(lr, 'spin', { sp: -0.8 });
    around(6, (a) => b.p('cyl', 0x9ff0ff, [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [0.24, 0.04, 0.24], [90, -a * R2D + 90, 0], { parent: lr, glow: 1.8, shadow: false }));
  }
  if (L >= 3) for (let i = 0; i < 3; i++) {
    const p = b.p('oct', [0xff9be6, 0x9ff0ff, 0xffe066][i], [0, lampY - 0.3, 0], [0.22, 0.4, 0.22], null, { glow: 1.8 });
    b.a(p, 'orbit', { r: 1.1, sp: 1.2, ph: i * 2.1, amp: 0.3 });
  }
  if (L >= 4) {
    const sky = b.p('cyl', 0xfff3b0, [0, lampY + 3.6, 0], [0.32, 5.5, 0.32], null, { glow: 1.6, opacity: 0.35, shadow: false });
    b.a(sky, 'pulse', { amp: 0.08, sp: 4 });
    goldTrim(b, h + 0.06, 0.65);
  }
  return { yaw: b.g(), muzzles: [muzzleAt(b.root, [0, lampY, 0])], noAim: true };
};

// ============================================================ COMMANDER (orb-folk)
T.commander = (b, L) => {
  const y = basePlat(b, 0xd8473a, 1.0, L);
  const NAVY = 0x3a5aa8, NAVY2 = 0x2a3f7a, RED = 0xd8473a;
  const yaw = b.g([0, y, 0]);
  const goldArm = L >= 4;
  const R = orbMan(b, yaw, {
    s: 0.95, col: NAVY, limb: NAVY2, foot: NAVY2, hand: goldArm ? GOLD : WHITE,
    arm: [[8, 0, -10], [-25, 0, 140]],
    eye: { iris: 0x6fb8ff, lid: NAVY2, lidTilt: 16 },
  });
  b.a(R.shoulders[1], 'fidget', { ax: 'x', amp: -0.7, r: rnd(4, 6), dur: 0.7 });
  b.a(R.shoulders[0], 'swing', { ax: 'x', amp: 0.08, sp: 1.3 });
  // coat details
  b.p('box', GOLD, [0, 0, 0.34], [0.05, 0.6, 0.04], null, { parent: R.torso, shadow: false });
  for (let k = 0; k < 3; k++) b.p('sphere', GOLD, [0.1, 0.18 - k * 0.18, 0.34], 0.06, null, { parent: R.torso, shadow: false });
  ring(b, GOLD, [0, 1.14 * 0.95 + 0.1, 0], 0.3, R.up, { thin: true, th: 2 });
  b.p('box', GOLD, [0, 1.14 * 0.95, 0.33], [0.14, 0.1, 0.04], null, { parent: R.up, shadow: false });
  for (const sd of [-1, 1]) {
    const tail = b.g([sd * 0.18, 1.2, -0.28], null, R.up);
    b.a(tail, 'swing', { ax: 'x', amp: 0.15, sp: 2, ph: sd });
    b.p('box', NAVY, [0, -0.3, 0], [0.24, 0.62, 0.05], [8, 0, sd * 6], { parent: tail });
  }
  // bicorne
  const hat = b.g([0, 0.32, -0.02], null, R.head);
  b.p('sphere', 0x1a1d2a, [0, 0, 0], [1.05, 0.34, 0.5], null, { parent: hat, gloss: true });
  b.p('box', GOLD, [0, -0.06, 0.18], [0.95, 0.04, 0.04], null, { parent: hat, shadow: false });
  b.p('cyl', L >= 4 ? GOLD : RED, [0.28, 0.05, 0.22], [0.16, 0.04, 0.16], [90, 0, 0], { parent: hat, shadow: false });
  // sword
  const sw = b.g([0, 0, 0], null, R.hands[1]);
  b.p('box', GOLD, [0, 0.12, 0], [0.32, 0.06, 0.08], null, { parent: sw, shadow: false });
  b.p('cyl8', 0x5a3a22, [0, -0.06, 0], [0.06, 0.24, 0.06], null, { parent: sw, shadow: false });
  b.p('box', 0xe8eef8, [0, 0.75, 0], [0.09, 1.2, 0.03], null, { parent: sw, gloss: true });
  b.p('cone', 0xe8eef8, [0, 1.42, 0], [0.09, 0.16, 0.03], null, { parent: sw, shadow: false });
  const muz = muzzleAt(sw, [0, 1.5, 0]);
  if (L >= 1) R.shoulders.forEach((sh, i) => {
    const sd = i ? 1 : -1;
    const ep = b.g([sd * 0.06, 0.2, 0], null, sh);
    b.p('cyl', GOLD, [0, 0, 0], [0.42, 0.08, 0.42], null, { parent: ep, glow: 1.1 });
    around(6, (a) => b.p('cyl8', GOLD, [Math.cos(a) * 0.2, -0.1, Math.sin(a) * 0.2], [0.03, 0.18, 0.03], null, { parent: ep, shadow: false }));
  });
  if (L >= 2) {
    const pole = b.g([0, 0, 0.08], null, R.hands[0]);
    b.p('cyl8', WOOD_D, [0, 0.8, 0], [0.06, 2.6, 0.06], null, { parent: pole });
    b.p('cone', GOLD, [0, 2.15, 0], [0.12, 0.26, 0.12], null, { parent: pole, glow: 1.2 });
    const fl = b.g([0.03, 1.75, 0], null, pole);
    b.a(fl, 'swing', { ax: 'y', amp: 0.4, sp: 2.4 });
    b.p('box', RED, [-0.42, 0, 0], [0.8, 0.55, 0.03], null, { parent: fl });
    b.p('star', GOLD, [-0.42, 0, 0.03], 0.3, null, { parent: fl, glow: 1.4, shadow: false });
  }
  if (L >= 3) {
    const pl = b.g([-0.32, 0.2, -0.05], [0, 0, 30], hat);
    b.a(pl, 'swing', { ax: 'z', amp: 0.12, sp: 2.2 });
    b.p('leaf', RED, [0, 0.3, 0], [0.32, 0.7, 1.4], null, { parent: pl });
    b.p('leaf', WHITE, [0.04, 0.3, 0.03], [0.16, 0.5, 1], null, { parent: pl, shadow: false });
  }
  if (L >= 4) {
    b.p('hemi', GOLD, [0, 0.0, 0.1], [0.78, 0.6, 0.62], [90, 0, 0], { parent: R.torso, gloss: true });
    b.p('star', 0xffffff, [0, 0.05, 0.42], 0.16, null, { parent: R.torso, glow: 2, shadow: false });
  }
  if (L >= 5) {
    const cape = b.g([0, 1.95 * 0.95, -0.36], [8, 0, 0], R.up);
    b.a(cape, 'swing', { ax: 'x', amp: 0.12, sp: 1.6 });
    b.p('box', RED, [0, -0.65, 0], [0.9, 1.3, 0.05], null, { parent: cape });
    b.p('box', GOLD, [0, -1.3, 0.01], [0.92, 0.08, 0.06], null, { parent: cape, shadow: false });
    for (let k = 0; k < 3; k++) b.p('star4', [GOLD, 0xff8a7a, 0x9ff0ff][k], [-0.18 + k * 0.12, 0.2, 0.36], 0.08, null, { parent: R.torso, glow: 1.6, shadow: false });
    goldTrim(b, 0.06, 0.95);
  }
  return { yaw, muzzles: [muz], noAim: true };
};

// ============================================================ SHAPE VAULT (bank)
T.vault = (b, L) => {
  const y = basePlat(b, 0xf2c14e, 1.25, L);
  const MARB = 0xf1ece0, MARB2 = 0xd9d2c2, DOME = L >= 2 ? GOLD : 0x4fb8a8;
  b.p('box', MARB2, [0, y + 0.1, 0.1], [2.1, 0.2, 1.8]);
  b.p('box', MARB2, [0, y + 0.06, 1.0], [1.3, 0.12, 0.25], null, { shadow: false });
  b.p('box', MARB, [0, y + 0.75, -0.05], [1.8, 1.1, 1.3]);
  b.p('box', MARB2, [0, y + 1.36, 0.05], [2.0, 0.14, 1.6]);
  // columns
  around(4, () => {}, 0);
  for (let i = 0; i < 4; i++) {
    const x = -0.75 + i * 0.5;
    b.p('cyl', MARB, [x, y + 0.75, 0.75], [0.2, 1.1, 0.2]);
    b.p('box', MARB2, [x, y + 0.24, 0.75], [0.28, 0.08, 0.28], null, { shadow: false });
    b.p('box', MARB2, [x, y + 1.26, 0.75], [0.28, 0.08, 0.28], null, { shadow: false });
  }
  b.p('tri', MARB, [0, y + 1.62, 0.5], [2.0, 0.6, 0.5], [90, 0, 0]);
  b.p('cyl', GOLD, [0, y + 1.58, 0.79], [0.22, 0.03, 0.22], [90, 0, 0], { glow: 1.2, shadow: false });
  // vault door with spinning wheel
  b.p('cyl', 0x6a7282, [0, y + 0.7, 0.62], [0.72, 0.1, 0.72], [90, 0, 0]);
  b.p('cyl', 0x8a93a4, [0, y + 0.7, 0.68], [0.6, 0.04, 0.6], [90, 0, 0], { shadow: false });
  const wheel = b.g([0, y + 0.7, 0.72]);
  b.a(wheel, 'twirl', { ax: 'z', r: rnd(4, 6), dur: 1.4, turns: 0.5 });
  ring(b, GOLD, [0, 0, 0], 0.2, wheel, { rot: [0, 0, 0], th: 1 });
  around(3, (a) => b.p('box', GOLD, [0, 0, 0], [0.5, 0.05, 0.04], [0, 0, a * R2D], { parent: wheel, shadow: false }));
  // dome
  b.p('cyl', MARB2, [0, y + 1.5, -0.1], [1.1, 0.16, 1.1]);
  b.p('hemi', DOME, [0, y + 1.58, -0.1], [1.0, 0.85, 1.0], null, { gloss: true, glow: L >= 2 ? 1.05 : 0 });
  b.p('cyl8', GOLD, [0, y + 2.1, -0.1], [0.06, 0.2, 0.06], null, { shadow: false });
  b.p('sphere', GOLD, [0, y + 2.22, -0.1], 0.12, null, { shadow: false });
  // sparkles
  for (let i = 0; i < 3; i++) {
    const sp = b.p('star4', 0xffe066, [0, y + 1.0, 0], 0.14, null, { glow: 2.4, shadow: false });
    b.a(sp, 'orbit', { r: 1.3, sp: 0.9, ph: i * 2.1, amp: 0.5 });
  }
  if (L >= 1) for (const [x, z, n] of [[-1.05, 0.85, 4], [1.05, 0.85, 3], [1.15, 0.45, 5]]) {
    for (let k = 0; k < n; k++) b.p('cyl', GOLD, [x, y + 0.05 + k * 0.08, z], [0.26, 0.07, 0.26], null, { glow: 1.15, shadow: false });
  }
  if (L >= 3) {
    const gem = b.p('oct', 0x4dff9a, [0, y + 2.75, -0.1], [0.42, 0.62, 0.42], null, { glow: 2 });
    b.a(gem, 'spin', { sp: 1.4 });
    b.a(gem, 'bob', { amp: 0.15, sp: 1.6 });
  }
  if (L >= 4) {
    for (const sd of [-1, 1]) {
      b.p('box', MARB, [sd * 1.25, y + 0.5, -0.2], [0.7, 0.8, 1.0]);
      b.p('hemi', GOLD, [sd * 1.25, y + 0.9, -0.2], [0.5, 0.4, 0.5], null, { gloss: true });
      const st = b.g([sd * 1.0, y + 0.1, 1.05]);
      orb(b, GOLD, [0, 0.12, 0], 0.26, st);
      orb(b, GOLD, [0, 0.38, 0], 0.22, st);
      b.p('oct', 0x4dff9a, [0, 0.44, 0.1], 0.08, null, { parent: st, glow: 2, shadow: false });
    }
    goldTrim(b, y + 0.02, 1.2);
  }
  return { yaw: b.g(), muzzles: [muzzleAt(b.root, [0, y + 2.4, 0])], noAim: true };
};

// ============================================================ FORGE SMITH (orb-folk)
T.forge = (b, L) => {
  const y = baseWood(b, 0xff6b3c, 1.1, L);
  const BR = 0xc98a5a, BR2 = 0x9a6438, FIRE = 0xff7a2c;
  const yaw = b.g([0, y, -0.25]);
  const R = orbMan(b, yaw, {
    s: 0.88, col: BR, limb: BR2, foot: 0x4a2e1a,
    arm: [[-40, 0, 20], [-118, 0, -8]],
    eye: { iris: 0xff9a3c, lid: BR2, lidTilt: 18 },
  });
  b.a(R.shoulders[1], 'drum', { ax: 'x', amp: 1.0, sp: 2.6 });
  b.a(R.up, 'drum', { ax: 'x', amp: 0.06, sp: 2.6 });
  // hammer
  const hm = b.g([0, 0, 0], null, R.hands[1]);
  b.p('cyl8', WOOD, [0, 0, 0.28], [0.07, 0.62, 0.07], [90, 0, 0], { parent: hm });
  b.p('box', L >= 4 ? GOLD : IRON, [0, -0.05, 0.62], [0.24, 0.42, 0.24], null, { parent: hm, gloss: L >= 4, glow: L >= 4 ? 1.2 : 0 });
  // anvil + sparks
  const big = L >= 2 ? 1.2 : 1;
  const anv = b.g([0, 0, 1.15], null, yaw);
  b.p('box', IRON_D, [0, 0.22, 0], [0.45 * big, 0.44, 0.45 * big], null, { parent: anv });
  b.p('box', IRON, [0, 0.52, 0], [0.75 * big, 0.2, 0.38 * big], null, { parent: anv });
  b.p('cone', IRON, [0.52 * big, 0.52, 0], [0.18, 0.4, 0.18], [0, 0, -90], { parent: anv });
  if (L >= 2) b.p('box', GOLD, [0, 0.63, 0], [0.78 * big, 0.03, 0.4 * big], null, { parent: anv, glow: 1.2, shadow: false });
  const hot = b.p('box', 0xffb347, [0, 0.66, 0], [0.32, 0.06, 0.12], null, { parent: anv, glow: 3 });
  b.a(hot, 'pulse', { amp: 0.15, sp: 5 });
  for (let i = 0; i < 4; i++) {
    const sp = b.p('star4', 0xffe066, [0, 0.75, 0], 0.09, null, { parent: anv, glow: 3, shadow: false });
    b.a(sp, 'orbit', { r: 0.3, sp: 3 + i, ph: i * 1.6, amp: 0.25 });
  }
  // furnace
  const fs = L >= 3 ? 1.2 : 1;
  const fur = b.g([-1.0, 0, -0.45], null, yaw);
  b.p('box', STONE_D, [0, 0.55 * fs, 0], [0.9 * fs, 1.1 * fs, 0.85 * fs], null, { parent: fur });
  b.p('box', 0x2a1a12, [0, 0.45 * fs, 0.43 * fs], [0.5 * fs, 0.42 * fs, 0.04], null, { parent: fur, shadow: false });
  const fl = b.p('sphere', FIRE, [0, 0.42 * fs, 0.46 * fs], [0.42 * fs, 0.32 * fs, 0.1], null, { parent: fur, glow: 2.8, shadow: false });
  b.a(fl, 'pulse', { amp: 0.18, sp: L >= 3 ? 7 : 4 });
  b.p('cyl', STONE, [0.2, 1.3 * fs, -0.15], [0.3, 0.6, 0.3], null, { parent: fur });
  for (let i = 0; i < 3; i++) {
    const e = b.p('sphere', i % 2 ? 0xffb347 : FIRE, [0.2, 1.7 * fs, -0.15], 0.1, null, { parent: fur, glow: 2.6, shadow: false });
    b.a(e, 'hop', { amp: 0.9, r: 1.3, dur: 1.1, ph: i * 0.43 });
  }
  if (L >= 3) {
    for (const sd of [-1, 1]) b.p('box', STONE, [sd * 0.52, 0.6, 0.1], [0.12, 1.3, 0.12], null, { parent: fur });
    const big2 = b.p('sphere', 0xffe066, [0, 0.45 * fs, 0.5 * fs], [0.22, 0.18, 0.08], null, { parent: fur, glow: 3.4, shadow: false });
    b.a(big2, 'pulse', { amp: 0.3, sp: 9 });
  }
  if (L >= 1) {
    b.p('box', 0x7a4a2a, [0, -0.05, 0.36], [0.62, 0.72, 0.04], null, { parent: R.torso });
    b.p('box', 0x7a4a2a, [0, -0.5, 0.0], [0.5, 0.36, 0.04], [0, 0, 0], { parent: R.up, shadow: false });
    b.p('box', 0x5a3420, [0, 0.12, 0.38], [0.22, 0.14, 0.02], null, { parent: R.torso, shadow: false });
  }
  if (L >= 4) {
    goldTrim(b, 0.06, 1.05);
    b.p('star', GOLD, [0, 0.12, 0.4], 0.16, null, { parent: R.torso, glow: 1.6, shadow: false });
  }
  return { yaw: b.g(), muzzles: [muzzleAt(anv, [0, 0.7, 0])], noAim: true };
};

// ============================================================ MENDER LANTERN (shrine)
T.mender = (b, L) => {
  const y = baseWood(b, 0xff6b9b, 0.9, L);
  const PINK = 0xff6b9b, LIGHT = 0xffcf7a;
  // moss and flowers around the post
  around(6, (a, i) => b.p('ico1', i % 2 ? 0x6cc850 : 0x5fb84a, [Math.cos(a) * 0.42, y + 0.08, Math.sin(a) * 0.42], [0.36, 0.2, 0.36], null, { flat: true, shadow: false }));
  around(5, (a, i) => b.p('sphere', [0xff9ec7, WHITE, 0xffe066][i % 3], [Math.cos(a) * 0.66, y + 0.16, Math.sin(a) * 0.66], 0.1, null, { shadow: false }), 0.3);
  b.p('cyl8', WOOD_D, [0, y + 1.25, 0], [0.18, 2.5, 0.18]);
  b.p('box', WOOD, [0, y + 2.25, 0], [1.9, 0.12, 0.12]);
  b.p('pyr', 0x8a3a50, [0, y + 2.75, 0], [0.9, 0.55, 0.9], null, { flat: true });
  b.p('box', WOOD_D, [0, y + 2.47, 0], [0.75, 0.06, 0.75], null, { shadow: false });
  b.p('sphere', GOLD, [0, y + 3.08, 0], 0.1, null, { shadow: false });
  const lantern = (x, yy, s, ph) => {
    const g = b.g([x, yy, 0]);
    b.a(g, 'swing', { ax: 'z', amp: 0.15, sp: 1.6, ph });
    b.p('box', IRON, [0, -0.15, 0], [0.03, 0.3, 0.03], null, { parent: g, shadow: false });
    b.p('cyl', 0x5a3a22, [0, -0.32, 0], [0.42 * s, 0.06, 0.42 * s], null, { parent: g });
    const lt = b.p('sphere', LIGHT, [0, -0.6 * s - 0.1, 0], [0.5 * s, 0.6 * s, 0.5 * s], null, { parent: g, glow: 2.2 });
    b.a(lt, 'pulse', { amp: 0.06, sp: 2.5, ph });
    for (let k = 0; k < 2; k++) ring(b, 0x8a3a50, [0, -0.45 * s - 0.1 - k * 0.3 * s, 0], 0.23 * s, g, { th: 0.5 });
    b.p('cyl', 0x5a3a22, [0, -1.0 * s - 0.08, 0], [0.32 * s, 0.06, 0.32 * s], null, { parent: g, shadow: false });
    b.p('box', PINK, [0, -1.15 * s - 0.1, 0], [0.04, 0.2, 0.04], null, { parent: g, shadow: false });
    return g;
  };
  lantern(0.8, y + 2.2, 0.85, 0);
  if (L >= 1) {
    lantern(-0.8, y + 2.2, 0.7, 1.4);
    lantern(0.35, y + 2.2, 0.5, 2.5);
  }
  const heartPos = [0, y + 3.5, 0];
  if (L >= 2) {
    const ht = b.g(heartPos);
    b.a(ht, 'spin', { sp: 1.3 });
    b.a(ht, 'bob', { amp: 0.15, sp: 2 });
    for (const sd of [-1, 1]) b.p('sphere', PINK, [sd * 0.14, 0.08, 0], 0.32, null, { parent: ht, glow: 2.2 });
    b.p('cone', PINK, [0, -0.17, 0], [0.48, 0.38, 0.28], [180, 0, 0], { parent: ht, glow: 2.2 });
  }
  if (L >= 3) for (let i = 0; i < 7; i++) b.a(b.p('sphere', 0xfff6a0, [0, y + 1.5, 0], 0.08, null, { glow: 3 }), 'orbit', { r: 0.9 + (i % 3) * 0.3, sp: 1 + i * 0.2, ph: i, amp: 0.6 });
  if (L >= 4) {
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.15, y + 3.5, -0.1]);
      b.a(w, 'flap', { ax: 'z', amp: 0.25, sp: 3, ph: sd > 0 ? 0 : Math.PI });
      for (let k = 0; k < 3; k++) b.p('leaf', 0xffffff, [sd * (0.5 + k * 0.05), 0.15 - k * 0.15, 0], [0.4, 0.9 - k * 0.2, 1], [0, 0, sd * (-65 + k * 25)], { parent: w, glow: 1.4, shadow: false });
    }
    b.p('torusThin', GOLD, [0, y + 4.0, 0], 0.5, [90, 0, 0], { glow: 2 });
    goldTrim(b, y + 0.02, 0.85);
  }
  return { yaw: b.g(), muzzles: [muzzleAt(b.root, heartPos)], noAim: true };
};

// ============================================================ CLOVER IDOL (lucky sprite on a pedestal)
T.clover = (b, L) => {
  const y = baseWood(b, 0x4fbf4a, 0.85, L);
  const LEAF = 0x4fbf4a, LEAF2 = 0x3f9e3a;
  const ped = L >= 2 ? GOLD : 0xe9e1cf;
  b.p('frustum4', ped, [0, y + 0.38, 0], [1.0, 0.76, 1.0], null, { flat: true, glow: L >= 2 ? 1.05 : 0 });
  b.p('box', L >= 2 ? 0xe9e1cf : STONE_D, [0, y + 0.78, 0], [0.82, 0.06, 0.82], null, { shadow: false });
  b.p('cyl8', LEAF2, [0, y + 1.2, 0], [0.1, 0.85, 0.1]);
  for (const sd of [-1, 1]) b.p('leaf', LEAF, [sd * 0.16, y + 1.1, 0.02], [0.18, 0.3, 1], [0, 0, sd * -50], { shadow: false });
  const head = b.g([0, y + 1.95, 0]);
  b.a(head, 'bob', { amp: 0.1, sp: 1.6 });
  const spin = b.g([0, 0, 0], null, head);
  b.a(spin, 'swing', { ax: 'z', amp: 0.18, sp: 1.2 });
  // four heart-shaped leaves (two lobes each)
  around(4, (a) => {
    const lf = b.g([Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0], [0, 0, a * R2D - 90], spin);
    for (const sd of [-1, 1]) orb(b, LEAF, [sd * 0.13, 0.08, 0], [0.34, 0.4, 0.14], lf);
    b.p('cone', LEAF, [0, -0.14, 0], [0.42, 0.3, 0.14], [180, 0, 0], { parent: lf });
  }, Math.PI / 4);
  orb(b, 0x6ad85a, [0, 0, 0.04], 0.48, head);
  for (const sd of [-1, 1]) b.p('arc', INK, [sd * 0.09, 0.04, 0.235], [0.1, 0.1, 0.5], null, { parent: head, shadow: false });
  b.p('arc', INK, [0, -0.06, 0.24], [0.1, 0.08, 0.5], [0, 0, 180], { parent: head, shadow: false });
  b.p('sphere', 0xff9ec7, [0.14, -0.1, 0.24], [0.08, 0.04, 0.03], null, { parent: head, shadow: false, opacity: 0.8 });
  b.p('sphere', 0xff9ec7, [-0.14, -0.1, 0.24], [0.08, 0.04, 0.03], null, { parent: head, shadow: false, opacity: 0.8 });
  if (L >= 1) {
    b.p('arc', 0xb8bcc8, [0, y + 0.35, 0.52], [0.5, 0.5, 1.4], [0, 0, 180]);
    for (const sd of [-1, 1]) b.p('sphere', INK, [sd * 0.16, y + 0.3, 0.55], 0.04, null, { shadow: false });
  }
  if (L >= 3) for (let i = 0; i < 5; i++) b.a(b.p('cyl', GOLD, [0, y + 1.6, 0], [0.22, 0.05, 0.22], [90, 0, 0], { glow: 1.6 }), 'orbit', { r: 1.0, sp: 1.6, ph: i * 1.25, amp: 0.3 });
  if (L >= 4) {
    const cols = [0xff5a5a, 0xffa53a, 0xffe14a, 0x5ad86a, 0x4aa8ff, 0xa36bff];
    cols.forEach((c, i) => b.p('arc', c, [0, y + 0.45, -0.55], [2.4 - i * 0.18, 2.4 - i * 0.18, 0.6], null, { glow: 1.5, shadow: false }));
    goldTrim(b, y + 0.02, 0.8);
  }
  return { yaw: head, muzzles: [head], noAim: true };
};
