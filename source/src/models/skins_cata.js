// Catastrophic skins (1.5): completely different towers with the same gameplay hooks (yaw + muzzles).
// Each builder gets (b, L, rawL, root) like the normal builders and still changes as it levels up.
import { around, ring, muzzleAt, orb, orbMan, basePlat, baseMech, baseRune, goldTrim } from './kit.js';

const R2D = 180 / Math.PI;
const GOLD = 0xffcf4a;

export const CATA = {};

// ================================================================ SOLAR MIRROR ARRAY: The Solar Eye
// A black monolith with a white diamond eye; tilted mirrors float around it and a little sun ("Light")
// feeds a beam that bounces mirror to mirror before the eye fires it (see Tower._bounceFx).
CATA.mirror = (b, L) => {
  const y = baseRune(b, 0xffd24a, 1.25, L);
  const yaw = b.g([0, y, 0]);
  // monolith
  const mono = b.g([0, 1.55, 0], null, yaw);
  b.a(mono, 'float', { amp: 0.06, sp: 0.9 });
  b.p('box', 0x0c0c10, [0, 0, 0], [1.5, 2.2, 0.32], null, { parent: mono, gloss: true });
  b.p('box', 0x1c1c24, [0, 0, -0.17], [1.56, 2.26, 0.04], null, { parent: mono });
  if (L >= 3) for (const sd of [-1, 1]) b.p('box', GOLD, [sd * 0.78, 0, 0], [0.05, 2.26, 0.34], null, { parent: mono, gloss: true });
  // the eye: white diamond, black pupil that tracks with the yaw
  const eye = b.g([0, 0.05, 0.17], null, mono);
  b.a(eye, 'blink', { r: 4.5 });
  b.p('oct', 0xffffff, [0, 0, 0], [0.9, 0.46, 0.06], [0, 0, 0], { parent: eye, glow: 1.15 });
  b.p('sphere', 0x050505, [0, 0, 0.04], [0.2, 0.2, 0.06], null, { parent: eye });
  b.p('sphere', 0xffffff, [0.05, 0.05, 0.07], 0.05, null, { parent: eye, glow: 2 });
  const muzzle = muzzleAt(eye, [0, 0, 0.12]);
  // mirrors: tilted squares with dark frames, drifting around the monolith
  const bounce = [];
  const sun = b.g([0.2, 3.2, -1.2], null, yaw);
  b.a(sun, 'bob', { amp: 0.15, sp: 1.2 });
  b.p('sphere', 0xffe066, [0, 0, 0], 0.32, null, { parent: sun, glow: 3.2 });
  const cor = b.p('ico1', 0xfff6c0, [0, 0, 0], 0.46, null, { parent: sun, glow: 1.4, opacity: 0.5 });
  b.a(cor, 'pulse', { amp: 0.2, sp: 4 });
  bounce.push(sun);
  const nm = L >= 4 ? 4 : 3;
  const spots = [[1.6, 0.9, 0.8, -35, 30], [-1.7, 0.6, 0.6, 40, -25], [-1.4, 2.6, -0.4, 25, 50], [1.5, 2.8, -0.6, -30, -40]];
  for (let i = 0; i < nm; i++) {
    const [x, yy, z, ry, rz] = spots[i];
    const mg = b.g([x, yy, z], [10, ry, rz], yaw);
    b.a(mg, 'bob', { amp: 0.12, sp: 1.1 + i * 0.2, ph: i });
    b.a(mg, 'swing', { ax: 'y', amp: 0.12, sp: 0.7, ph: i });
    b.p('box', 0x14141a, [0, 0, 0], [0.95, 0.95, 0.08], null, { parent: mg });
    b.p('box', 0xf4f6ff, [0, 0, 0.045], [0.8, 0.8, 0.02], null, { parent: mg, glow: 1.05 });
    b.p('box', 0xffffff, [-0.18, 0.18, 0.06], [0.22, 0.05, 0.01], [0, 0, 45], { parent: mg, glow: 1.8 });
    bounce.push(muzzleAt(mg, [0, 0, 0.08]));
  }
  if (L >= 5) {
    const halo = b.g([0, 0.25, 0], [90, 0, 0], yaw);
    b.a(halo, 'spin', { ax: 'z', sp: 0.4 });
    around(16, (a, i) => b.p('box', i % 2 ? GOLD : 0xffe066, [Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0], [0.32, 0.06, 0.04], [0, 0, a * R2D], { parent: halo, glow: i % 2 ? 0 : 1.6 }));
  }
  if (L >= 6) goldTrim(b, y + 0.02, 1.25);
  return { yaw, muzzles: [muzzle], bounce };
};

// ================================================================ PELLET TROOPER: Star Ranger
CATA.pellet = (b, L) => {
  const y = basePlat(b, 0x8a5cff, 1.0, L);
  const pad = b.g([0, y, 0]);
  ring(b, 0x8a5cff, [0, 0.05, 0], 0.9, pad, { thin: true, th: 2, glow: 1.6 });
  const yaw = b.g([0, y + 0.25, 0]);
  b.a(yaw, 'bob', { amp: 0.1, sp: 1.6 });
  const R = orbMan(b, yaw, { s: 0.85, col: 0xf2f2f8, limb: 0xd8dae6, foot: 0x4a4e66, chest: 0xf2f2f8, hand: 0x4a4e66, arm: [[-80, 0, 8], [-75, 0, -12]], eye: { iris: 0x7fe8ff } });
  // bubble helmet with a starfield visor
  b.p('sphere', 0xbfe8ff, [0, 0, 0], 1.12, null, { parent: R.head, opacity: 0.35, gloss: true });
  b.p('torusThin', GOLD, [0, -0.45, 0], [1.05, 1.05, 3], [90, 0, 0], { parent: R.head, gloss: true });
  b.p('cyl8', 0x4a4e66, [0.36, 0.42, -0.1], [0.04, 0.4, 0.04], [0, 0, -20], { parent: R.head });
  b.p('sphere', 0xff4a8a, [0.44, 0.62, -0.1], 0.08, null, { parent: R.head, glow: 2.4 });
  // jetpack with flickering flames
  const jp = b.g([0, 0.05, -0.42], null, R.torso);
  for (const sd of [-1, 1]) {
    b.p('cyl', 0x8a90a8, [sd * 0.18, 0, 0], [0.22, 0.6, 0.22], null, { parent: jp, gloss: true });
    b.p('cone', 0x4a4e66, [sd * 0.18, -0.38, 0], [0.22, 0.16, 0.22], [180, 0, 0], { parent: jp });
    const fl = b.p('cone', 0x7fe8ff, [sd * 0.18, -0.62, 0], [0.16, 0.38, 0.16], [180, 0, 0], { parent: jp, glow: 2.6 });
    b.a(fl, 'pulse', { amp: 0.3, sp: 9, ph: sd });
  }
  b.p('box', 0x8a5cff, [0, 0.1, 0.34], [0.36, 0.22, 0.04], null, { parent: R.torso, glow: 1.4 });
  // ray blasters
  const muzzles = [];
  const blaster = (hand, sd) => {
    const g = b.g([0, 0, 0.12], null, hand);
    b.a(g, 'recoil', { ax: 'z', amp: -0.18 });
    b.p('box', 0x4a3a8a, [0, 0, 0.16], [0.18, 0.22, 0.38], null, { parent: g, gloss: true });
    b.p('box', 0x7fe8ff, [0, 0.115, 0.16], [0.06, 0.02, 0.3], null, { parent: g, glow: 2.2 });
    b.p('cyl', 0x4a4e66, [0, 0.02, 0.45], [0.09, 0.2, 0.09], [90, 0, 0], { parent: g });
    around(3, (a) => b.p('torusThin', 0x8a5cff, [0, 0.02, 0.32 + a * 0.03], [0.16, 0.16, 3], null, { parent: g, glow: 2 }));
    b.p('sphere', 0x7fe8ff, [0, 0.02, 0.56], 0.06, null, { parent: g, glow: 3 });
    muzzles.push(muzzleAt(g, [0, 0.02, 0.6]));
  };
  blaster(R.hands[1], 1);
  if (L >= 5) blaster(R.hands[0], -1);
  // a tiny planet in orbit, rings appear with levels
  const pl = b.p('sphere', 0xff8a5a, [0, 2.6, 0], 0.26, null, { gloss: true });
  b.a(pl, 'orbit', { r: 1.4, sp: 0.6, amp: 0.2 });
  if (L >= 3) {
    const pr = b.p('torusThin', 0xffe08a, [0, 2.6, 0], [0.6, 0.6, 3], [70, 0, 0], { glow: 1.2 });
    b.a(pr, 'orbit', { r: 1.4, sp: 0.6, amp: 0.2 });
  }
  for (let i = 0; i < (L >= 6 ? 5 : 3); i++) {
    const st = b.p('star4', 0xffffff, [0, 1.2 + i * 0.35, 0], 0.1, null, { glow: 3 });
    b.a(st, 'orbit', { r: 1.0 + i * 0.12, sp: -1.2, ph: i * 1.3, amp: 0.25 });
  }
  // 1.5.5 deluxe: hover board, shoulder boosters, chest star, a ringed giant planet and a comet trail
  const board = b.g([0, -0.08, 0], null, yaw);
  b.p('capsule', 0xf2f2f8, [0, 0, 0], [0.26, 1.9, 0.75], [0, 0, 90], { parent: board, gloss: true });
  b.p('box', 0x8a5cff, [0, -0.12, 0], [1.6, 0.04, 0.5], null, { parent: board, glow: 2.2 });
  for (const sd of [-1, 1]) {
    const f = b.p('cone', 0x7fe8ff, [sd * 1.0, -0.02, 0], [0.18, 0.42, 0.18], [0, 0, sd * 90], { parent: board, glow: 2.6 });
    b.a(f, 'pulse', { amp: 0.3, sp: 9, ph: sd });
    const bo = b.g([sd * 0.48, 1.55, -0.36], null, yaw);
    b.p('cyl', 0xd8dae6, [0, 0, 0], [0.24, 0.55, 0.24], null, { parent: bo, gloss: true });
    b.p('cone', 0x8a5cff, [0, 0.38, 0], [0.24, 0.26, 0.24], null, { parent: bo });
    const fl = b.p('cone', 0x7fe8ff, [0, -0.45, 0], [0.16, 0.4, 0.16], [180, 0, 0], { parent: bo, glow: 2.8 });
    b.a(fl, 'pulse', { amp: 0.35, sp: 10, ph: sd });
  }
  b.p('star4', GOLD, [0, 1.42, 0.34], 0.22, null, { parent: yaw, glow: 2.4 });
  const gp = b.g([0, 3.5, 0]);
  b.a(gp, 'orbit', { r: 2.2, sp: 0.35, amp: 0.25 });
  b.p('sphere', 0x5a8aff, [0, 0, 0], 0.48, null, { parent: gp, gloss: true });
  b.p('torusThin', 0xffe08a, [0, 0, 0], [1.4, 1.4, 3], [70, 0, 20], { parent: gp, glow: 1.6 });
  for (let i = 0; i < 7; i++) {
    const c = b.p('star4', 0xffffff, [0, 2.4, 0], 0.17 - i * 0.017, null, { glow: 3 });
    b.a(c, 'orbit', { r: 1.75, sp: 1.2, ph: -i * 0.18, amp: 0.1 });
  }
  return { yaw, muzzles };
};

// ================================================================ BOOMSTACK CANNON: Galleon Deck
CATA.cannon = (b, L) => {
  // its own little sea
  b.p('cyl', 0x1d6fd1, [0, 0.12, 0], [2.9, 0.24, 2.9]);
  const wv = b.g([0, 0.26, 0]);
  b.a(wv, 'spin', { sp: 0.3 });
  around(10, (a) => b.p('sphere', 0xe8f8ff, [Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3], [0.3, 0.08, 0.18], [0, -a * R2D, 0], { parent: wv }));
  const yaw = b.g([0, 0.3, 0]);
  const ship = b.g([0, 0, 0], null, yaw);
  b.a(ship, 'swing', { ax: 'z', amp: 0.05, sp: 1.2 });
  b.a(ship, 'swing', { ax: 'x', amp: 0.03, sp: 0.9, ph: 1 });
  b.a(ship, 'bob', { amp: 0.05, sp: 1.2 });
  const HULL = 0x8a5a34, HULL2 = 0x6a4228, DECK = 0xc8925a;
  b.p('box', HULL, [0, 0.35, 0], [1.1, 0.6, 2.3], null, { parent: ship });
  b.p('wedge', HULL, [0, 0.35, 1.5], [1.1, 0.6, 0.8], [90, 0, 0], { parent: ship });
  b.p('box', HULL2, [0, 0.7, -0.9], [1.14, 0.5, 0.7], null, { parent: ship });
  b.p('box', DECK, [0, 0.66, 0.15], [1.0, 0.04, 2.0], null, { parent: ship });
  for (const sd of [-1, 1]) {
    b.p('box', GOLD, [sd * 0.56, 0.6, 0.1], [0.04, 0.06, 2.4], null, { parent: ship, gloss: true });
    for (let i = 0; i < (L >= 3 ? 3 : 2); i++) b.p('cyl', 0x24262b, [sd * 0.6, 0.42, -0.4 + i * 0.6], [0.14, 0.22, 0.14], [0, 0, 90], { parent: ship });
  }
  // mast, sails and the skull flag
  b.p('cyl8', 0x5a3a22, [0, 1.8, -0.1], [0.08, 2.4, 0.08], null, { parent: ship });
  const sail = b.g([0, 1.8, 0.0], null, ship);
  b.a(sail, 'swing', { ax: 'y', amp: 0.08, sp: 1.3 });
  b.p('box', 0xf4efe2, [0, 0.1, 0.05], [1.3, 1.0, 0.05], [8, 0, 0], { parent: sail });
  if (L >= 2) b.p('box', 0xf4efe2, [0, 0.95, 0.03], [0.9, 0.55, 0.04], [6, 0, 0], { parent: sail });
  b.p('box', 0x24262b, [0, 0.15, 0.09], [0.32, 0.32, 0.02], null, { parent: sail });
  const flag = b.g([0, 3.05, -0.1], null, ship);
  b.a(flag, 'swing', { ax: 'y', amp: 0.4, sp: 3 });
  b.p('box', 0x1a1a1e, [0, 0, -0.25], [0.04, 0.3, 0.5], null, { parent: flag });
  b.p('sphere', 0xf4efe2, [0.03, 0.02, -0.25], 0.08, null, { parent: flag });
  // bow cannon
  const gun = b.g([0, 0.85, 1.1], null, ship);
  b.a(gun, 'recoil', { ax: 'z', amp: 0.3 });
  b.p('cyl', 0x24262b, [0, 0, 0.35], [0.3, 0.9, 0.3], [90, 0, 0], { parent: gun, gloss: true });
  b.p('torusThin', GOLD, [0, 0, 0.75], [0.36, 0.36, 3], null, { parent: gun, gloss: true });
  if (L >= 4) b.p('cyl', 0x24262b, [0, 0.3, 0.2], [0.22, 0.7, 0.22], [90, 0, 0], { parent: gun, gloss: true });
  const smoke = b.p('sphere', 0x9a9a9a, [0, 0.1, 1.0], 0.25, null, { parent: gun, opacity: 0.45, soft: true });
  b.a(smoke, 'float', { amp: 0.15, sp: 2 });
  if (L >= 5) {
    // a treasure chest and a parrot on the stern
    b.p('box', 0x8a5a34, [0, 1.05, -0.95], [0.5, 0.35, 0.36], null, { parent: ship });
    b.p('box', GOLD, [0, 1.25, -0.95], [0.52, 0.06, 0.38], null, { parent: ship, gloss: true });
    const par = b.g([0.4, 1.0, -0.6], null, ship);
    b.a(par, 'bob', { amp: 0.05, sp: 3 });
    b.p('sphere', 0x2fbf4a, [0, 0.15, 0], [0.18, 0.26, 0.18], null, { parent: par, gloss: true });
    b.p('cone', 0xffc23a, [0, 0.25, 0.12], [0.06, 0.1, 0.06], [90, 0, 0], { parent: par });
    b.p('sphere', 0xd8344a, [0, 0.3, 0], 0.1, null, { parent: par });
  }
  if (L >= 6) ring(b, GOLD, [0, 0.26, 0], 1.45, null, { thin: true, th: 2 });
  // 1.5.5 deluxe: foremast, crow's nest, rigging, stern lanterns, bowsprit with a gilded figurehead, broadside guns, spray
  b.p('cyl8', 0x5a3a22, [0, 1.55, 0.95], [0.07, 2.0, 0.07], null, { parent: ship });
  const sail2 = b.g([0, 1.6, 1.0], null, ship);
  b.a(sail2, 'swing', { ax: 'y', amp: 0.08, sp: 1.3, ph: 1 });
  b.p('box', 0xf4efe2, [0, 0.05, 0.03], [1.0, 0.85, 0.04], [8, 0, 0], { parent: sail2 });
  b.p('box', 0xd8344a, [0, 0.05, 0.06], [1.02, 0.14, 0.02], null, { parent: sail2 });
  b.p('cyl', 0x8a5a34, [0, 2.7, -0.1], [0.45, 0.24, 0.45], null, { parent: ship });
  b.p('torusThin', 0x5a3a22, [0, 2.84, -0.1], [0.48, 0.48, 3], [90, 0, 0], { parent: ship });
  for (const sd of [-1, 1]) {
    b.p('box', 0x3a2a1a, [sd * 0.3, 1.75, -0.6], [0.02, 0.02, 1.7], [-48, sd * 8, 0], { parent: ship });
    b.p('box', 0x3a2a1a, [sd * 0.3, 1.75, 0.45], [0.02, 0.02, 1.7], [48, -sd * 8, 0], { parent: ship });
    b.p('sphere', 0xffc23a, [sd * 0.45, 1.15, -1.22], 0.13, null, { parent: ship, glow: 2.6 });
    for (let i = 0; i < 3; i++) b.p('cyl', 0x24262b, [sd * 0.63, 0.47, -0.65 + i * 0.6], [0.13, 0.3, 0.13], [0, 0, 90], { parent: ship });
  }
  b.p('cyl8', 0x5a3a22, [0, 0.85, 2.05], [0.05, 1.3, 0.05], [62, 0, 0], { parent: ship });
  b.p('cone', GOLD, [0, 0.5, 1.95], [0.2, 0.55, 0.2], [75, 0, 0], { parent: ship, gloss: true });
  for (let i = 0; i < 4; i++) {
    const sp = b.p('sphere', 0xe8f8ff, [0, 0.32, 0], 0.2, null, { opacity: 0.75 });
    b.a(sp, 'orbit', { r: 1.3, sp: 1.1, ph: i * 1.57, amp: 0.12 });
  }
  return { yaw, muzzles: [muzzleAt(gun, [0, 0, 0.9])] };
};

// ================================================================ FROST WISP: Aurora Phoenix
CATA.frost = (b, L) => {
  const y = baseRune(b, 0x9ff6ff, 1.0, L);
  const yaw = b.g([0, y + 1.3, 0]);
  b.a(yaw, 'bob', { amp: 0.18, sp: 1.3 });
  const ICE = 0xcff6ff, ICE2 = 0x8fe0ff;
  b.p('ico1', ICE, [0, 0, 0], [0.7, 0.62, 0.95], null, { parent: yaw, gloss: true, flat: true });
  b.p('oct', ICE2, [0, 0.12, -0.55], [0.3, 0.3, 0.6], [80, 0, 0], { parent: yaw, gloss: true });
  // head, beak, crest
  const head = b.g([0, 0.55, 0.45], null, yaw);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.5, idle: true });
  b.p('ico1', ICE, [0, 0, 0], 0.42, null, { parent: head, gloss: true, flat: true });
  b.p('cone', 0xbfe0ff, [0, -0.02, 0.3], [0.12, 0.3, 0.12], [90, 0, 0], { parent: head });
  for (const sd of [-1, 1]) b.p('sphere', 0x2a6aff, [sd * 0.13, 0.06, 0.15], 0.07, null, { parent: head, glow: 2.4 });
  around(3, (a, i) => b.p('oct', 0xe8fbff, [0, 0.25 + i * 0.05, -0.08 - i * 0.14], [0.05, 0.36 - i * 0.06, 0.05], [-30 - i * 15, 0, 0], { parent: head, glow: 1.5 }));
  // crystal wings
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.3, 0.3, -0.05], [0, 0, sd * -30], yaw);
    b.a(w, 'flap', { ax: 'z', amp: 0.35, sp: 2.4, ph: sd > 0 ? 0 : Math.PI });
    const n = L >= 3 ? 6 : 5;
    for (let i = 0; i < n; i++) b.p('oct', i % 2 ? ICE : ICE2, [sd * (0.5 + i * 0.3), 0.1 + i * 0.06, -0.1 - i * 0.12], [0.2, 1.3 - i * 0.12, 0.07], [-20, 0, sd * (75 - i * 8)], { parent: w, gloss: true, glow: i >= n - 2 ? 1.4 : 0 });
  }
  // aurora tail ribbons
  const tail = b.g([0, -0.05, -0.8], null, yaw);
  b.a(tail, 'swing', { ax: 'y', amp: 0.2, sp: 1.6 });
  const AUR = [0x6affc8, 0x7fb8ff, 0xc88aff];
  for (let i = 0; i < (L >= 4 ? 3 : 2); i++) b.p('box', AUR[i], [(i - 1) * 0.15, -0.1 * i, -0.6], [0.12, 0.03, 1.3], [-15 - i * 8, (i - 1) * 10, 0], { parent: tail, glow: 1.8, opacity: 0.85 });
  // snowflakes and a frost halo
  for (let i = 0; i < (L >= 5 ? 5 : 3); i++) {
    const sf = b.p('star', 0xe8fbff, [0, 1.6 + (i % 2) * 0.4, 0], 0.14, null, { glow: 2 });
    b.a(sf, 'orbit', { r: 1.2 + (i % 3) * 0.2, sp: 0.8, ph: i * 1.25, amp: 0.25 });
  }
  if (L >= 2) {
    const h = b.g([0, 1.1, 0], [90, 0, 0], yaw);
    b.a(h, 'spin', { ax: 'z', sp: 0.6 });
    ring(b, 0xbff6ff, [0, 0, 0], 0.32, h, { thin: true, th: 2, glow: 2, rot: [0, 0, 0] });
  }
  // 1.5.5 deluxe: icicle crown, fanned tail, aurora arcs and drifting ice crystals
  around(5, (a, i) => b.p('oct', 0xe8fbff, [Math.cos(a) * 0.2, 0.38, Math.sin(a) * 0.2 - 0.05], [0.07, 0.5 - (i % 2) * 0.14, 0.07], [-20, 0, 0], { parent: head, glow: 1.8 }));
  for (let i = 0; i < 5; i++) b.p('oct', i % 2 ? 0xcff6ff : 0x9fe0ff, [(i - 2) * 0.2, -0.05, -0.8 - Math.abs(i - 2) * 0.06], [0.13, 1.0, 0.05], [-72, (i - 2) * 15, 0], { parent: yaw, gloss: true, glow: 1.2 });
  const AUR2 = [0x6affc8, 0x7fb8ff, 0xc88aff, 0xff8ab8];
  for (let i = 0; i < 4; i++) {
    const arc = b.g([0, 0.2, 0], [0, i * 45, 0], yaw);
    b.a(arc, 'spin', { sp: 0.35 + i * 0.1 });
    b.p('arc', AUR2[i], [0, 0, 0], [2.5 + i * 0.3, 2.5 + i * 0.3, 1.6], null, { parent: arc, glow: 1.6, opacity: 0.75 });
  }
  for (let i = 0; i < 6; i++) {
    const c = b.p('oct', 0xe8fbff, [0, 0.5, 0], [0.13, 0.32, 0.13], null, { glow: 1.6 });
    b.a(c, 'orbit', { r: 1.7, sp: -0.7, ph: i * 1.05, amp: 0.4 });
    b.a(c, 'spin', { sp: 2 });
  }
  return { yaw, muzzles: [muzzleAt(yaw, [0, 0, 0.5])] };
};

// ================================================================ PRISM LANCER: Celestial Lancer
CATA.prism = (b, L) => {
  const y = basePlat(b, 0x6a8aff, 1.0, L);
  const yaw = b.g([0, y, 0]);
  const NIGHT = 0x1c2350, NIGHT2 = 0x2a3470;
  const R = orbMan(b, yaw, { s: 1.0, col: NIGHT, limb: NIGHT2, foot: 0x141a3c, chest: NIGHT, hand: 0xe8e4ff, arm: [[-70, 0, -10], [-95, 0, 15]], eye: { iris: 0xfff2b0 } });
  // stars scattered over the body
  const dots = [[0.3, 0.2, 0.3], [-0.25, -0.1, 0.33], [0.1, -0.25, 0.34], [-0.1, 0.3, 0.3]];
  for (const p of dots) b.p('star4', 0xffffff, p, 0.07, null, { parent: R.torso, glow: 2.8 });
  b.p('star4', 0xffffff, [0.25, 0.3, 0.32], 0.06, null, { parent: R.head, glow: 2.8 });
  // crescent helm
  b.p('arc', 0xe8e4ff, [0, 0.45, 0], [0.9, 0.9, 1.6], [0, 0, 0], { parent: R.head, gloss: true });
  b.p('star4', GOLD, [0, 0.72, 0.05], 0.14, null, { parent: R.head, glow: 2.4 });
  // cape of night sky
  const cape = b.g([0, 1.95, -0.38], [8, 0, 0], R.up);
  b.a(cape, 'swing', { ax: 'x', amp: 0.1, sp: 1.5 });
  b.p('box', 0x10143a, [0, -0.7, 0], [0.9, 1.4, 0.04], null, { parent: cape });
  for (let i = 0; i < 6; i++) b.p('star4', 0xffffff, [((i * 37) % 7 - 3) * 0.12, -0.25 - (i * 0.21), 0.03], 0.05, null, { parent: cape, glow: 2.6 });
  // lances of starlight
  const muzzles = [];
  const lance = (hand) => {
    const g = b.g([0, 0, 0], [70, 0, 0], hand);
    b.a(g, 'fireSwing', { ax: 'x', amp: -0.3 });
    b.p('cyl8', 0xe8e4ff, [0, 0.5, 0], [0.06, 1.6, 0.06], null, { parent: g, gloss: true });
    b.p('oct', 0xbfe0ff, [0, 1.5, 0], [0.16, 0.6, 0.16], null, { parent: g, glow: 2.8 });
    const sp = b.g([0, 1.5, 0], null, g);
    b.a(sp, 'spin', { sp: 3 });
    around(4, (a) => b.p('star4', 0xffffff, [Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25], 0.08, null, { parent: sp, glow: 3 }));
    muzzles.push(muzzleAt(g, [0, 1.85, 0]));
  };
  lance(R.hands[1]);
  if (L >= 6) lance(R.hands[0]);
  // orbiting moon + constellation ring
  const moon = b.p('sphere', 0xf4f0e2, [0, 3.2, 0], 0.3, null, { gloss: true });
  b.a(moon, 'orbit', { r: 1.5, sp: 0.5, amp: 0.2 });
  if (L >= 3) {
    const cr = b.g([0, 0.6, 0]);
    b.a(cr, 'spin', { sp: -0.3 });
    around(7, (a) => b.p('star4', 0xbfe0ff, [Math.cos(a) * 1.35, Math.sin(a * 3) * 0.15, Math.sin(a) * 1.35], 0.1, null, { parent: cr, glow: 2.6 }));
  }
  if (L >= 5) for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.3, 2.1, -0.4], null, R.up);
    b.a(w, 'flap', { ax: 'z', amp: 0.1, sp: 1.3, ph: sd > 0 ? 0 : 3.1 });
    for (let i = 0; i < 3; i++) b.p('leaf', 0xbfe0ff, [sd * (0.5 + i * 0.1), 0.2 - i * 0.2, 0], [0.3, 0.9 - i * 0.15, 1.2], [0, 0, sd * (-60 + i * 25)], { parent: w, glow: 1.5 });
  }
  // 1.5.5 deluxe: crescent pauldrons, a crown of stars, a spinning constellation net and a comet
  for (const sd of [-1, 1]) {
    b.p('hemi', 0xe8e4ff, [sd * 0.62, 1.95, 0], [0.64, 0.42, 0.62], null, { parent: R.up, gloss: true });
    b.p('star4', GOLD, [sd * 0.62, 2.2, 0.15], 0.13, null, { parent: R.up, glow: 2.4 });
  }
  around(5, (a) => b.p('star4', GOLD, [Math.cos(a) * 0.38, 0.66, Math.sin(a) * 0.38], 0.13, null, { parent: R.head, glow: 2.4 }));
  const net = b.g([0, 1.3, 0], null, yaw);
  b.a(net, 'spin', { sp: 0.25 });
  const npts = [];
  around(7, (a) => { const q = [Math.cos(a) * 1.7, Math.sin(a * 2) * 0.45, Math.sin(a) * 1.7]; npts.push(q); b.p('star4', 0xffffff, q, 0.15, null, { parent: net, glow: 3 }); });
  for (let i = 0; i < 7; i++) {
    const q = npts[i], w = npts[(i + 1) % 7];
    const len = Math.hypot(w[0] - q[0], w[1] - q[1], w[2] - q[2]);
    b.p('box', 0xbfe0ff, [(q[0] + w[0]) / 2, (q[1] + w[1]) / 2, (q[2] + w[2]) / 2], [0.03, 0.03, len], [-Math.asin((w[1] - q[1]) / len) * R2D, Math.atan2(w[0] - q[0], w[2] - q[2]) * R2D, 0], { parent: net, glow: 1.6 });
  }
  const comet = b.g([0, 3.7, 0]);
  b.a(comet, 'orbit', { r: 2.3, sp: 0.9, amp: 0.3 });
  b.p('ico1', 0xe8f6ff, [0, 0, 0], 0.22, null, { parent: comet, glow: 3 });
  b.p('cone', 0x9fc8ff, [0, 0, -0.45], [0.17, 0.85, 0.17], [-90, 0, 0], { parent: comet, glow: 1.6, opacity: 0.7 });
  return { yaw, muzzles };
};

// ================================================================ BLADE DANCER: Sakura Ronin
CATA.blade = (b, L) => {
  const y = baseWoodPlank(b, L);
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, { s: 0.95, col: 0x3a2a4a, limb: 0x2a1e38, foot: 0x1a1424, chest: 0xd8344a, hand: 0xf4e4d4, arm: [[-60, 0, -30], [-60, 0, 30]], eye: { iris: 0xff8fb8, lidTilt: 14 } });
  // straw hat
  b.p('cone', 0xd8b46a, [0, 0.55, 0], [1.8, 0.45, 1.8], null, { parent: R.head });
  b.p('torusThin', 0xa8803a, [0, 0.38, 0], [1.6, 1.6, 3], [90, 0, 0], { parent: R.head });
  b.p('box', 0xd8344a, [0, -0.05, -0.4], [0.5, 0.06, 0.02], null, { parent: R.head });
  // kimono sash
  b.p('torusThin', 0xffe0ea, [0, -0.25, 0], [0.95, 0.95, 4], [90, 0, 0], { parent: R.torso });
  // twin katanas
  for (let i = 0; i < 2; i++) {
    const k = b.g([0, 0, 0.1], [80, 0, 0], R.hands[i]);
    b.a(k, 'fireSwing', { ax: 'z', amp: i ? 1.2 : -1.2 });
    b.p('box', 0x1a1424, [0, 0.12, 0], [0.07, 0.3, 0.07], null, { parent: k });
    b.p('cyl8', GOLD, [0, 0.3, 0], [0.16, 0.03, 0.16], null, { parent: k, gloss: true });
    b.p('box', 0xf4f6ff, [0, 0.95, 0], [0.04, 1.3, 0.1], null, { parent: k, gloss: true });
    b.p('box', 0xff8fb8, [0, 0.95, 0.04], [0.01, 1.2, 0.02], null, { parent: k, glow: 1.8 });
  }
  // orbiting blossom blades
  const n = L >= 4 ? 8 : L >= 2 ? 6 : 4;
  const spin = b.g([0, 1.4, 0]);
  b.a(spin, 'spin', { sp: 2.2 });
  around(n, (a, i) => b.p('leaf', i % 2 ? 0xffb8d0 : 0xff8fb8, [Math.cos(a) * 1.6, Math.sin(a * 2) * 0.15, Math.sin(a) * 1.6], [0.3, 0.45, 1], [0, -a * R2D, 70], { parent: spin, glow: 1.4 }));
  // petals drifting
  for (let i = 0; i < 5; i++) {
    const p = b.p('leaf', 0xffc8dc, [0, 2.4 - i * 0.3, 0], [0.12, 0.18, 1], null, { glow: 1.2 });
    b.a(p, 'orbit', { r: 1.0 + i * 0.2, sp: 0.5 + i * 0.1, ph: i * 1.7, amp: 0.4 });
  }
  if (L >= 5) {
    // a little blossom tree on the dais
    b.p('cyl8', 0x5a3a2a, [0.9, y + 0.7, -0.6], [0.12, 1.4, 0.12], [0, 0, -10]);
    b.p('ico1', 0xffb8d0, [0.95, y + 1.5, -0.6], [0.8, 0.6, 0.8], null, { flat: true });
  }
  // 1.5.5 deluxe: a red torii gate, glowing stone lanterns, crossed scabbards and a petal storm
  const tg = b.g([0, y, -1.25]);
  for (const sd of [-1, 1]) b.p('cyl', 0xc8282a, [sd * 1.1, 1.45, 0], [0.2, 2.9, 0.2], null, { parent: tg });
  b.p('box', 0x1a1424, [0, 2.95, 0], [3.0, 0.2, 0.3], null, { parent: tg });
  b.p('box', 0xc8282a, [0, 2.62, 0], [2.6, 0.15, 0.22], null, { parent: tg });
  b.p('box', 0xc8282a, [0, 2.78, 0], [0.18, 0.32, 0.18], null, { parent: tg });
  for (const sd of [-1, 1]) {
    const lx = sd * 1.25;
    b.p('box', 0x8a8a86, [lx, y + 0.35, 0.85], [0.3, 0.7, 0.3]);
    b.p('box', 0x8a8a86, [lx, y + 0.78, 0.85], [0.5, 0.12, 0.5]);
    b.p('box', 0xffd27a, [lx, y + 0.94, 0.85], [0.24, 0.22, 0.24], null, { glow: 2.2 });
    b.p('pyr', 0x6a6a66, [lx, y + 1.15, 0.85], [0.55, 0.28, 0.55]);
    b.p('box', 0x1a1424, [sd * 0.18, 1.6, -0.42], [0.08, 1.3, 0.1], [0, 0, sd * 30], { parent: R.up });
  }
  for (let i = 0; i < 9; i++) {
    const pt = b.p('leaf', i % 2 ? 0xffb8d0 : 0xffc8dc, [0, 0.8 + (i % 4) * 0.5, 0], [0.15, 0.22, 1], null, { glow: 1.3 });
    b.a(pt, 'orbit', { r: 1.9 + (i % 3) * 0.3, sp: 0.6 + i * 0.08, ph: i * 0.7, amp: 0.5 });
  }
  return { yaw, muzzles: [muzzleAt(R.torso, [0, 0, 0.4])] };
};
function baseWoodPlank(b, L) {
  b.p('cyl8', 0x5a3a2a, [0, 0.14, 0], [2.1, 0.28, 2.1]);
  b.p('cyl8', 0xc8925a, [0, 0.32, 0], [1.9, 0.08, 1.9]);
  around(8, (a) => b.p('box', 0x8a5a34, [Math.cos(a) * 0.95, 0.37, Math.sin(a) * 0.95], [0.5, 0.03, 0.12], [0, -a * R2D, 0]));
  if (L >= 3) ring(b, 0xd8344a, [0, 0.38, 0], 1.0, null, { thin: true, th: 2 });
  return 0.37;
}

// ================================================================ STARFALL SAGE: Event Horizon
CATA.sage = (b, L) => {
  const y = baseRune(b, 0xb98cff, 1.1, L);
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, { s: 1.0, col: 0x241a3a, limb: 0x1a1230, foot: 0x120c22, chest: 0x2e2050, hand: 0xb98cff, legs: false, arm: [[-150, 0, -20], [-150, 0, 20]], eye: { iris: 0xd8b8ff } });
  // robe cone instead of legs
  b.p('cone', 0x1a1230, [0, 0.62, 0], [1.3, 1.3, 1.3], null, { parent: R.up });
  b.p('torusThin', 0xb98cff, [0, 0.05, 0], [1.3, 1.3, 3], [90, 0, 0], { parent: R.up, glow: 1.6 });
  b.p('cone', 0x241a3a, [0, 0.75, -0.08], [0.95, 0.85, 0.95], null, { parent: R.head });
  // the black hole above its hands
  const bh = b.g([0, 4.3, 0], null, R.up);
  b.a(bh, 'bob', { amp: 0.12, sp: 1.0 });
  b.p('sphere', 0x020204, [0, 0, 0], 0.7, null, { parent: bh });
  const disk = b.g([0, 0, 0], [72, 0, 0], bh);
  b.a(disk, 'spin', { ax: 'z', sp: 2.4 });
  b.p('torus', 0xff9a4a, [0, 0, 0], [1.6, 1.6, 2.2], null, { parent: disk, glow: 2.6 });
  b.p('torusThin', 0xffe0b0, [0, 0, 0], [2.0, 2.0, 2], null, { parent: disk, glow: 2.2 });
  if (L >= 3) b.p('torusThin', 0xb98cff, [0, 0, 0], [2.5, 2.5, 2], null, { parent: disk, glow: 1.8 });
  const lens = b.g([0, 0, 0], [0, 0, 0], bh);
  b.a(lens, 'spin', { ax: 'y', sp: -0.8 });
  b.p('torusThin', 0xffffff, [0, 0, 0], [1.5, 1.5, 3], [0, 0, 90], { parent: lens, glow: 1.4, opacity: 0.6 });
  // floating spellbooks
  for (let i = 0; i < (L >= 4 ? 3 : 2); i++) {
    const bk = b.g([0, 1.8 + i * 0.4, 0]);
    b.a(bk, 'orbit', { r: 1.3, sp: 0.6, ph: i * 2.1, amp: 0.2 });
    b.p('box', [0x6a2a8a, 0x2a4a8a, 0x8a2a3a][i], [0, 0, 0], [0.4, 0.08, 0.3], null, { parent: bk });
    b.p('box', 0xf4efe2, [0.02, 0, 0], [0.36, 0.06, 0.27], null, { parent: bk });
  }
  // stars being pulled in
  for (let i = 0; i < 4; i++) {
    const s = b.p('star4', 0xffffff, [0, 4.3 + y, 0], 0.08, null, { glow: 3 });
    b.a(s, 'orbit', { r: 1.8 + i * 0.2, sp: 1.6 + i * 0.3, ph: i * 1.6, amp: 0.3 });
  }
  if (L >= 5) goldTrim(b, y + 0.02, 1.1);
  // 1.5.5 deluxe: debris spiralling into the hole, a lensing ring, four floating obelisks and glowing robe trims
  for (let i = 0; i < 7; i++) {
    const rk = b.p('dod', 0x3a3038, [0, 0, 0], 0.16 + (i % 3) * 0.07, null, { parent: bh, flat: true });
    b.a(rk, 'orbit', { r: 1.3 + (i % 3) * 0.35, sp: 1.8 - i * 0.15, ph: i * 0.9, amp: 0.15 });
  }
  b.p('torusThin', 0xffffff, [0, 0, 0], [3.4, 3.4, 2], [90, 0, 0], { parent: bh, glow: 1.2, opacity: 0.5 });
  around(4, (a) => {
    const ob = b.g([Math.cos(a) * 2.0, y + 1.3, Math.sin(a) * 2.0]);
    b.a(ob, 'bob', { amp: 0.2, sp: 1.0, ph: a });
    b.p('oct', 0x1a1230, [0, 0, 0], [0.42, 1.7, 0.42], null, { parent: ob, gloss: true });
    b.p('box', 0xb98cff, [0, 0, 0.22], [0.08, 1.05, 0.02], null, { parent: ob, glow: 2 });
  }, Math.PI / 4);
  b.p('torusThin', 0xb98cff, [0, 0.4, 0], [1.3, 1.3, 3], [90, 0, 0], { parent: R.up, glow: 2 });
  b.p('torusThin', 0xb98cff, [0, 1.0, 0], [0.9, 0.9, 3], [90, 0, 0], { parent: R.up, glow: 2 });
  return { yaw, muzzles: [muzzleAt(bh, [0, 0, 0])] };
};

// ================================================================ RAILSPIRE: Orbital Railgun
CATA.rail = (b, L) => {
  const y = baseMech(b, 0x2fe0ff, 1.1, L);
  // launch pad pylons
  around(3, (a) => b.p('box', 0x3a3d44, [Math.cos(a) * 0.8, y + 0.5, Math.sin(a) * 0.8], [0.16, 1.0, 0.16], [Math.sin(a) * 18, 0, -Math.cos(a) * 18]));
  const yaw = b.g([0, y + 1.6, 0]);
  b.a(yaw, 'bob', { amp: 0.12, sp: 1.0 });
  const body = b.g([0, 0, 0], null, yaw);
  b.p('cyl', 0xd8dde4, [0, 0, 0], [0.9, 1.0, 0.9], [90, 0, 0], { parent: body, gloss: true });
  b.p('torusThin', GOLD, [0, 0, 0], [0.95, 0.95, 3], null, { parent: body, gloss: true });
  // solar wings
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.5, 0, 0], null, body);
    b.a(w, 'swing', { ax: 'x', amp: 0.06, sp: 0.6, ph: sd });
    b.p('box', 0x9aa0a8, [sd * 0.4, 0, 0], [0.8, 0.06, 0.06], null, { parent: w });
    const n = L >= 4 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      b.p('box', 0x1a3a8a, [sd * (1.0 + i * 0.72), 0, 0], [0.66, 0.04, 0.9], null, { parent: w, gloss: true });
      b.p('box', 0x2fe0ff, [sd * (1.0 + i * 0.72), 0.03, 0], [0.62, 0.01, 0.02], null, { parent: w, glow: 1.6 });
    }
  }
  // the rail with glowing coils
  const rail = b.g([0, 0.05, 0.4], null, body);
  b.a(rail, 'recoil', { ax: 'z', amp: 0.35 });
  for (const sd of [-1, 1]) b.p('box', 0x4a4e56, [sd * 0.12, 0, 1.1], [0.08, 0.16, 2.4], null, { parent: rail, gloss: true });
  for (let i = 0; i < (L >= 5 ? 6 : 4); i++) {
    const c = b.p('torusThin', 0x2fe0ff, [0, 0, 0.3 + i * 0.4], [0.42, 0.42, 3], null, { parent: rail, glow: 2.2 });
    b.a(c, 'pulse', { amp: 0.15, sp: 4, ph: i * 0.6 });
  }
  // rotating comms dish + antenna
  const dish = b.g([0, 0.55, -0.3], null, body);
  b.a(dish, 'spin', { sp: 1 });
  b.p('hemi', 0xf4f6ff, [0, 0.1, 0], [0.6, 0.2, 0.6], [180, 0, 0], { parent: dish, gloss: true });
  b.p('sphere', 0xff3a2a, [0, 0.25, 0], 0.06, null, { parent: dish, glow: 2.6 });
  if (L >= 6) {
    const halo = b.g([0, 0, 0], [0, 0, 0], body);
    b.a(halo, 'spin', { ax: 'z', sp: 1.2 });
    ring(b, GOLD, [0, 0, 0], 0.75, halo, { thin: true, th: 2, glow: 1.6, rot: [0, 0, 0] });
  }
  // 1.5.5 deluxe: lit launch pylons, a station ring, docking arms and an engine bell with exhaust
  around(4, (a) => {
    b.p('box', 0x3a3d44, [Math.cos(a) * 1.35, y + 0.9, Math.sin(a) * 1.35], [0.22, 1.8, 0.22]);
    const lt = b.p('sphere', 0xff3a2a, [Math.cos(a) * 1.35, y + 1.86, Math.sin(a) * 1.35], 0.11, null, { glow: 3 });
    b.a(lt, 'pulse', { amp: 0.6, sp: 4, ph: a });
  }, Math.PI / 4);
  const st = b.g([0, 0, -0.2], null, body);
  b.a(st, 'spin', { ax: 'z', sp: 0.6 });
  ring(b, 0xd8dde4, [0, 0, 0], 1.3, st, { thin: true, th: 4, gloss: true, rot: [0, 0, 0] });
  around(4, (a) => b.p('box', 0x9aa0a8, [Math.cos(a) * 1.3, Math.sin(a) * 1.3, 0], [0.32, 0.32, 0.32], null, { parent: st, gloss: true }));
  for (const sd of [-1, 1]) b.p('box', 0x4a4e56, [sd * 0.45, -0.38, 0.2], [0.08, 0.65, 0.08], [0, 0, sd * 30], { parent: body });
  b.p('cone', 0xd8dde4, [0, 0, -0.75], [0.62, 0.6, 0.62], [-90, 0, 0], { parent: body, gloss: true });
  const ex = b.p('cone', 0x2fe0ff, [0, 0, -1.2], [0.42, 0.65, 0.42], [-90, 0, 0], { parent: body, glow: 2.4 });
  b.a(ex, 'pulse', { amp: 0.3, sp: 6 });
  return { yaw, muzzles: [muzzleAt(rail, [0, 0, 2.35])] };
};

// ================================================================ NOVA CANNON: Supernova Reactor
CATA.nova = (b, L) => {
  const y = baseMech(b, 0xff7a1a, 1.3, L);
  // heavy reactor feet and coolant pipes
  around(4, (a) => {
    b.p('box', 0x3a3d44, [Math.cos(a) * 1.0, y + 0.35, Math.sin(a) * 1.0], [0.4, 0.7, 0.4], [0, -a * R2D, 0]);
    b.p('cyl', 0x2fe0c8, [Math.cos(a) * 0.7, y + 0.55, Math.sin(a) * 0.7], [0.12, 0.9, 0.12], [Math.sin(a) * 40, 0, -Math.cos(a) * 40], { glow: 1.4 });
  }, Math.PI / 4);
  const yaw = b.g([0, y + 1.5, 0]);
  const core = b.g([0, 0, 0], null, yaw);
  b.a(core, 'recoil', { ax: 'z', amp: 0.25 });
  // the caged star (grows as the shot charges)
  const star = b.p('sphere', 0xfff0c0, [0, 0, 0], 0.7, null, { parent: core, glow: 3.4 });
  b.a(star, 'charge', { prop: 'scale', amp: 0.7 });
  const corona = b.p('ico1', 0xffb347, [0, 0, 0], 0.95, null, { parent: core, glow: 1.5, opacity: 0.45 });
  b.a(corona, 'pulse', { amp: 0.15, sp: 5 });
  // gyroscope rings, tumbling faster while charging
  const nr = L >= 3 ? 4 : 3;
  for (let i = 0; i < nr; i++) {
    const gim = b.g([0, 0, 0], [i * 45, i * 30, 0], core);
    const sp = b.g([0, 0, 0], null, gim);
    b.a(sp, 'charge', { ax: i % 2 ? 'x' : 'y', sp: i % 2 ? -3 : 3.6 });
    ring(b, i === nr - 1 ? GOLD : 0x9aa0a8, [0, 0, 0], 1.05 + i * 0.16, sp, { rot: [0, 0, 0], thin: true, th: 2.2, gloss: true });
    for (const sd of [-1, 1]) b.p('box', 0x3a3d44, [sd * (1.05 + i * 0.16), 0, 0], [0.12, 0.2, 0.2], null, { parent: sp });
  }
  // plasma arcs
  for (let i = 0; i < (L >= 4 ? 4 : 2); i++) {
    const arc = b.p('blade', 0x9a7aff, [0, 0, 0], [0.08, 0.5, 0.08], null, { parent: core, glow: 2.8 });
    b.a(arc, 'orbit', { r: 0.95, sp: 3 + i, ph: i * 1.6, amp: 0.4 });
  }
  // emitter nozzle
  b.p('cyl', 0x3a3d44, [0, 0, 1.25], [0.5, 0.5, 0.5], [90, 0, 0], { parent: core, gloss: true });
  b.p('torusThin', 0xff7a1a, [0, 0, 1.5], [0.5, 0.5, 3], null, { parent: core, glow: 2.4 });
  if (L >= 5) goldTrim(b, y + 0.03, 1.3);
  // 1.5.5 deluxe: four reactor pylons feeding plasma conduits into the core, warning beacons and a hazard ring
  around(4, (a) => {
    const x = Math.cos(a) * 1.6, z = Math.sin(a) * 1.6;
    b.p('box', 0x3a3d44, [x, y + 1.15, z], [0.32, 2.3, 0.32]);
    b.p('box', 0xffc24a, [x, y + 0.3, z], [0.34, 0.12, 0.34]);
    b.p('box', 0xffc24a, [x, y + 1.9, z], [0.34, 0.12, 0.34]);
    const lt = b.p('sphere', 0xff7a1a, [x, y + 2.42, z], 0.14, null, { glow: 3 });
    b.a(lt, 'pulse', { amp: 0.5, sp: 5, ph: a });
    b.p('cyl8', 0x9a7aff, [x * 0.62, y + 1.75, z * 0.62], [0.09, 1.3, 0.09], [Math.sin(a) * 62, 0, -Math.cos(a) * 62], { glow: 2.4 });
  }, Math.PI / 4);
  const hz = b.g([0, y + 0.06, 0]);
  b.a(hz, 'spin', { sp: 0.5 });
  around(14, (a, i) => b.p('box', i % 2 ? 0xffc24a : 0x24262b, [Math.cos(a) * 2.0, 0, Math.sin(a) * 2.0], [0.5, 0.04, 0.2], [0, -a * R2D, 0], { parent: hz }));
  return { yaw, muzzles: [muzzleAt(core, [0, 0, 1.6])] };
};

// ================================================================ STORM CALLER: Thunder Titan
CATA.storm = (b, L) => {
  const y = baseRune(b, 0x7fb8ff, 1.1, L);
  const yaw = b.g([0, y, 0]);
  const CLOUD = 0x8a96b4, CLOUD2 = 0x6a7694;
  const R = orbMan(b, yaw, { s: 1.05, bulk: 1.2, col: CLOUD, limb: CLOUD2, foot: 0x4a5270, chest: 0x9aa6c4, hand: 0xbfd0ff, arm: [[-140, 0, -25], [-30, 0, 20]], eye: { iris: 0xfff2a0, lidTilt: 20 } });
  // cloud puffs all over the titan
  for (const [p, s, par] of [[[0.35, 0.2, 0.1], 0.45, R.torso], [[-0.35, 0.25, 0.05], 0.42, R.torso], [[0, -0.3, 0.15], 0.5, R.torso], [[0.3, 0.35, -0.1], 0.35, R.head], [[-0.3, 0.38, -0.1], 0.35, R.head]]) {
    const c = b.p('sphere', 0xc8d0e4, p, s, null, { parent: par, soft: true });
    b.a(c, 'pulse', { amp: 0.05, sp: 1.5 });
  }
  // lightning crown
  const cr = b.g([0, 0.6, 0], null, R.head);
  around(L >= 4 ? 7 : 5, (a) => b.p('blade', 0xfff2a0, [Math.cos(a) * 0.4, 0.2, Math.sin(a) * 0.4], [0.08, 0.36, 0.08], [Math.sin(a) * 18, 0, -Math.cos(a) * 18], { parent: cr, glow: 2.8 }));
  // beard of storm cloud
  b.p('sphere', 0x5a6684, [0, -0.45, 0.2], [0.7, 0.5, 0.5], null, { parent: R.head, soft: true });
  // lightning staff in the raised hand
  const st = b.g([0, 0, 0], [0, 0, 0], R.hands[0]);
  b.p('cyl8', 0x4a5270, [0, 0.4, 0], [0.08, 1.6, 0.08], null, { parent: st });
  const bolt = b.g([0, 1.35, 0], null, st);
  b.a(bolt, 'pulse', { amp: 0.15, sp: 6 });
  b.p('blade', 0xfff2a0, [0.08, 0.15, 0], [0.12, 0.5, 0.12], [0, 0, 25], { parent: bolt, glow: 3 });
  b.p('blade', 0xfff2a0, [-0.05, -0.15, 0], [0.1, 0.4, 0.1], [0, 0, -25], { parent: bolt, glow: 3 });
  // the storm cloud over it all
  const cloud = b.g([0, 4.2, 0], null, yaw);
  b.a(cloud, 'bob', { amp: 0.1, sp: 0.8 });
  for (let i = 0; i < 6; i++) b.p('sphere', i % 2 ? CLOUD : CLOUD2, [Math.cos(i) * 0.7, Math.sin(i * 2) * 0.12, Math.sin(i) * 0.5], 0.7 + (i % 3) * 0.15, null, { parent: cloud, soft: true });
  if (L >= 3) for (let i = 0; i < 3; i++) {
    const f = b.p('blade', 0xbfe0ff, [Math.cos(i * 2.1) * 0.7, -0.6, Math.sin(i * 2.1) * 0.5], [0.06, 0.5, 0.06], null, { parent: cloud, glow: 2.6 });
    b.a(f, 'pulse', { amp: 0.6, sp: 7 + i, ph: i });
  }
  if (L >= 6) goldTrim(b, y + 0.02, 1.1);
  // 1.5.5 deluxe: a cloud throne, shoulder thunderheads, lightning striking from the storm and a thunder orb
  const th = b.g([0, 0, -0.8], null, yaw);
  for (let i = 0; i < 6; i++) b.p('sphere', i % 2 ? 0x8a96b4 : 0x6a7694, [Math.cos(i * 1.1) * 0.8, 1.1 + i * 0.32, -0.1], 0.72, null, { parent: th, soft: true });
  for (const sd of [-1, 1]) {
    const sc = b.g([sd * 0.72, 2.3, 0], null, R.up);
    b.a(sc, 'bob', { amp: 0.06, sp: 1.5, ph: sd });
    for (let i = 0; i < 3; i++) b.p('sphere', 0xc8d0e4, [sd * 0.1 * i, 0.15, (i - 1) * 0.22], 0.32, null, { parent: sc, soft: true });
    b.p('blade', 0xfff2a0, [0, -0.22, 0], [0.06, 0.36, 0.06], null, { parent: sc, glow: 3 });
  }
  for (let i = 0; i < 4; i++) {
    const bolt = b.g([Math.cos(i * 1.6) * 1.1, -1.5, Math.sin(i * 1.6) * 0.8], null, cloud);
    b.a(bolt, 'pulse', { amp: 0.9, sp: 5 + i, ph: i });
    for (let k = 0; k < 3; k++) b.p('blade', 0xfff2a0, [k % 2 ? 0.12 : -0.12, -k * 0.55, 0], [0.08, 0.6, 0.08], [0, 0, k % 2 ? 25 : -25], { parent: bolt, glow: 3 });
  }
  const orbh = b.p('ico1', 0x9fd0ff, [0, 0.2, 0.2], 0.32, null, { parent: R.hands[1], glow: 2.6 });
  b.a(orbh, 'pulse', { amp: 0.2, sp: 6 });
  return { yaw, muzzles: [muzzleAt(cloud, [0, -0.4, 0])] };
};

// 1.5.5: every Catastrophic except The Solar Eye (kept exactly as designed) grows 20%, stands on a spinning
// ground sigil and is circled by glowing shards in its own colour.
const SIGIL = { pellet: 0x8a5cff, cannon: 0xffc23a, frost: 0x9ff6ff, prism: 0x9fb8ff, blade: 0xff8fb8, sage: 0xb98cff, rail: 0x2fe0ff, nova: 0xff7a1a, storm: 0xfff2a0 };
for (const id of Object.keys(SIGIL)) addSigil(id, SIGIL[id]);

// Wraps CATA[id] with the 20% growth, the spinning ground sigil and the orbiting shards (also used by skins_cata2.js).
export function addSigil(id, C) {
  const base = CATA[id];
  CATA[id] = (b, L, raw, root) => {
    const refs = base(b, L, raw, root);
    if (refs.yaw) refs.yaw.scale.multiplyScalar(1.2);
    const s1 = b.g([0, 0.08, 0]);
    b.a(s1, 'spin', { sp: 0.4 });
    b.p('ring', C, [0, 0, 0], [3.6, 1, 3.6], null, { parent: s1, glow: 1.8 });
    around(12, (a) => b.p('box', C, [Math.cos(a) * 1.55, 0.01, Math.sin(a) * 1.55], [0.1, 0.02, 0.4], [0, -a * R2D, 0], { parent: s1, glow: 2.2 }));
    const s2 = b.g([0, 0.1, 0]);
    b.a(s2, 'spin', { sp: -0.6 });
    ring(b, C, [0, 0, 0], 2.05, s2, { thin: true, th: 3, glow: 2, rot: [90, 0, 0] });
    around(6, (a) => b.p('tri', C, [Math.cos(a) * 2.05, 0.02, Math.sin(a) * 2.05], [0.3, 0.3, 0.3], [-90, 0, -a * R2D], { parent: s2, glow: 2.2 }));
    for (let i = 0; i < 5; i++) {
      const sh = b.p('oct', C, [0, 1.2 + (i % 2) * 0.9, 0], [0.12, 0.34, 0.12], null, { glow: 2.4 });
      b.a(sh, 'orbit', { r: 2.3, sp: 0.7, ph: i * 1.257, amp: 0.35 });
      b.a(sh, 'spin', { sp: 2.5 });
    }
    return refs;
  };
}
