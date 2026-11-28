// EASY - Meadow Sprites: soft pastel critters, jelly bodies, leaves, petals and starlight.
import { INK, GOLD, WHITE, TAU, R2D, rnd, around, orb, ring, beadEyes, glowEyes, leg, arm, wing, chain, puffs, orbiters, core, grip } from './enemy_kit.js';

export const M = {};
const MINT = 0x8ff0b0, MINT2 = 0x5fcf8a, PINK = 0xff9ec7, PEACH = 0xffb38a, LILAC = 0xc9a6ff, BUTTER = 0xffe27a, SKY = 0x8fd8ff, LEAF = 0x6cc850;

const sprout = (b, parent, pos, s = 1) => {
  const g = b.g(pos, null, parent);
  b.a(g, 'swing', { ax: 'z', amp: 0.25, sp: 3 });
  b.a(g, 'stride', { ax: 'x', amp: 0.2, r: 1 });
  b.p('cyl8', MINT2, [0, 0.12 * s, 0], [0.04 * s, 0.26 * s, 0.04 * s], null, { parent: g });
  for (const sd of [-1, 1]) b.p('leaf', LEAF, [sd * 0.1 * s, 0.26 * s, 0], [0.18 * s, 0.26 * s, 1], [0, 0, -sd * 60], { parent: g });
  return g;
};

// ---------------------------------------------------------------- Bloblet
M.bloblet = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.28 });
  const jelly = b.g([0, 0.62, 0], null, g);
  b.a(jelly, 'stride', { ax: 'x', amp: 0.12, r: 2, ph: 1.2 });
  orb(b, MINT, [0, 0, 0], [1.1, 0.9, 1.05], jelly);
  orb(b, 0xc8ffdc, [0.1, 0.18, 0.18], [0.5, 0.3, 0.5], jelly, { opacity: 0.5 });
  beadEyes(b, jelly, { pos: [0, 0.08, 0.48], s: 1.1 });
  for (const sd of [-1, 1]) b.p('sphere', PINK, [sd * 0.3, -0.08, 0.42], [0.14, 0.07, 0.05], null, { parent: jelly, shadow: false });
  b.p('arc', INK, [0, -0.1, 0.5], [0.12, 0.08, 0.5], [0, 0, 180], { parent: jelly, shadow: false });
  sprout(b, jelly, [0, 0.42, 0]);
  for (const sd of [-1, 1]) {
    const f = orb(b, MINT2, [sd * 0.26, 0.1, 0.05], [0.26, 0.18, 0.32], b.root);
    b.a(f, 'walkLift', { amp: 0.16, ph: sd > 0 ? 0 : Math.PI });
  }
};

// ---------------------------------------------------------------- Pebble Hopper
M.hopper = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.6 });
  const bod = b.g([0, 0.8, 0], null, g);
  b.a(bod, 'stride', { ax: 'x', amp: 0.22, r: 2, ph: 0.6 });
  b.p('dod', PEACH, [0, 0, 0], [1.1, 0.95, 1.15], null, { parent: bod, flat: true });
  b.p('dod', 0xffd6bf, [0, -0.12, 0.3], [0.62, 0.5, 0.5], null, { parent: bod, flat: true });
  b.p('dod', 0xe8936a, [0.3, 0.32, -0.2], 0.3, null, { parent: bod, flat: true });
  beadEyes(b, bod, { pos: [0, 0.18, 0.5], s: 1.05, sep: 0.2 });
  for (const sd of [-1, 1]) {
    const ear = b.g([sd * 0.26, 0.42, -0.1], [0, 0, -sd * 15], bod);
    b.a(ear, 'stride', { ax: 'x', amp: 0.5, r: 2, ph: 2.2 + sd * 0.2 });
    b.p('leaf', PEACH, [0, 0.38, 0], [0.32, 0.8, 1.6], null, { parent: ear });
    b.p('leaf', PINK, [0, 0.36, 0.03], [0.18, 0.55, 0.8], null, { parent: ear, shadow: false });
    const ft = b.g([sd * 0.34, -0.66, -0.1], null, bod);
    b.a(ft, 'stride', { ax: 'x', amp: 0.5, r: 2, ph: -1 });
    b.p('capsule', 0xe8936a, [0, 0, 0.12], [0.24, 0.32, 0.24], [90, 0, 0], { parent: ft });
  }
  orb(b, 0xfff4dc, [0, 0.05, -0.62], 0.36, bod);
};

// ---------------------------------------------------------------- Dart Wisp
M.dartwisp = (b) => {
  const g = b.g([0, 0.95, 0]);
  b.a(g, 'bob', { amp: 0.16, sp: 6 });
  b.a(g, 'wobble', { amp: 0.12, sp: 5 });
  b.p('cone', SKY, [0, 0, 0.25], [0.62, 1.25, 0.62], [90, 0, 0], { parent: g, gloss: true });
  orb(b, 0xdff5ff, [0, 0, -0.38], 0.62, g);
  core(b, g, [0, 0, 0.88], 0xffffff, 0.18, { sp: 9 });
  glowEyes(b, g, { pos: [0, 0.12, -0.08], col: 0x2a6ad8, glow: 1.4, s: 0.9, sep: 0.13 });
  orbiters(b, g, [0, 0, -0.7], 3, 0.38, (p, pos, a) => b.p('tet', 0x5bb8f0, pos, 0.28, [0, 0, a * R2D], { parent: p, flat: true }), { ax: 'z', sp: 8, rot: [90, 0, 0] });
  for (let i = 0; i < 4; i++) {
    const t = b.p('sphere', i % 2 ? 0xdff5ff : SKY, [0, 0, -1.0 - i * 0.32], 0.24 - i * 0.045, null, { parent: g, glow: 1.3, shadow: false });
    b.a(t, 'float', { amp: 0.1, sp: 7, ph: i });
  }
};

// ---------------------------------------------------------------- Petal Moth (flying)
M.moth = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.18, sp: 3 });
  b.a(g, 'wobble', { amp: 0.08, sp: 2 });
  for (let k = 0; k < 3; k++) orb(b, k % 2 ? 0xb58cf0 : LILAC, [0, 0, -0.15 - k * 0.3], 0.42 - k * 0.08, g);
  b.p('ico1', 0xfff4f8, [0, 0.02, 0.22], [0.55, 0.45, 0.4], null, { parent: g, soft: true });
  const head = b.g([0, 0.08, 0.5], null, g);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.6 });
  orb(b, 0xe9dcff, [0, 0, 0], 0.4, head);
  beadEyes(b, head, { pos: [0, 0.03, 0.16], s: 0.8, sep: 0.12 });
  for (const sd of [-1, 1]) {
    const an = b.g([sd * 0.1, 0.16, 0.06], [-25, 0, sd * 25], head);
    b.a(an, 'swing', { ax: 'z', amp: 0.15, sp: 4, ph: sd });
    b.p('leaf', 0xffe27a, [0, 0.25, 0], [0.2, 0.5, 1], null, { parent: an, shadow: false });
    wing(b, g, [sd * 0.18, 0.06, 0.05], sd, { style: 'insect', col: PINK, col2: 0xffc4dc, spots: BUTTER, size: 1.15, amp: 0.75, sp: 15 });
    for (let k = 0; k < 2; k++) {
      const lg = b.p('cyl8', INK, [sd * 0.16, -0.25, 0.15 - k * 0.25], [0.03, 0.32, 0.03], [0, 0, sd * 20], { parent: g, shadow: false });
      b.a(lg, 'swing', { ax: 'x', amp: 0.2, sp: 3, ph: k });
    }
  }
  const dust = orbiters(b, g, [0, -0.2, -0.3], 3, 0.6, (p, pos) => b.p('sphere', BUTTER, pos, 0.07, null, { parent: p, glow: 2 }), { sp: 3 });
};

// ---------------------------------------------------------------- Cubby Tank
M.cubby = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  const bod = b.g([0, 1.0, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.p('box', BUTTER, [0, 0, 0], [1.4, 1.2, 1.4], null, { parent: bod, flat: true });
  b.p('box', 0xffd04a, [0, 0.02, 0.71], [1.05, 0.88, 0.06], null, { parent: bod, flat: true });
  for (const sd of [-1, 1]) {
    b.p('box', 0xe0a93a, [sd * 0.74, 0, 0], [0.12, 1.0, 1.15], null, { parent: bod, flat: true });
    for (let k = 0; k < 2; k++) b.p('sphere', 0xfff4dc, [sd * 0.81, 0.3 - k * 0.6, 0.4], 0.09, null, { parent: bod, shadow: false });
  }
  b.p('box', 0xe0a93a, [0, 0.66, 0], [1.25, 0.12, 1.25], null, { parent: bod, flat: true });
  beadEyes(b, bod, { pos: [0, 0.16, 0.76], s: 1.25, sep: 0.22, brow: 0x9a6a24 });
  b.p('box', 0xff9ec7, [0, -0.18, 0.76], [0.3, 0.06, 0.04], null, { parent: bod, shadow: false });
  const tuft = b.g([0, 0.72, 0], null, bod);
  b.a(tuft, 'swing', { ax: 'z', amp: 0.3, sp: 3 });
  for (let k = 0; k < 3; k++) b.p('leaf', k === 1 ? LEAF : MINT2, [(k - 1) * 0.12, 0.25, 0], [0.22, 0.5, 1], [0, k * 60, (k - 1) * -25], { parent: tuft });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.45, 0.42, sz * 0.42], { len: 0.42, th: 0.28, col: 0xe0a93a, ph: i === 0 || i === 3 ? 0 : Math.PI, amp: 0.55, joint: false, footGeo: 'box' }));
};

// ---------------------------------------------------------------- Twinkle Pair / Twinklet
const starSprite = (b, parent, pos, col, s, ph) => {
  const g = b.g(pos, null, parent);
  b.a(g, 'bob', { amp: 0.1, sp: 3, ph });
  const st = b.g([0, 0, 0], null, g);
  b.a(st, 'swing', { ax: 'z', amp: 0.25, sp: 2.5, ph });
  b.p('star', col, [0, 0, 0], [s, s, s * 2.2], null, { parent: st, gloss: true });
  b.p('star', 0xffffff, [0, 0, 0.05 * s], [s * 0.55, s * 0.55, s], null, { parent: st, glow: 1.4, shadow: false });
  beadEyes(b, st, { pos: [0, 0.02 * s, 0.24 * s], s: s * 0.9, sep: 0.12 });
  return g;
};
M.twinkle = (b) => {
  const g = b.g([0, 0.95, 0]);
  b.a(g, 'walkBob', { amp: 0.18 });
  const pair = b.g([0, 0, 0], null, g);
  b.a(pair, 'swing', { ax: 'y', amp: 0.45, sp: 1.6 });
  b.a(pair, 'swing', { ax: 'z', amp: 0.15, sp: 2.2 });
  const L = starSprite(b, pair, [-0.42, 0, 0], 0xfff4dc, 0.95, 0);
  const R = starSprite(b, pair, [0.42, 0, 0], BUTTER, 0.95, 3);
  b.p('cyl8', 0xfff6a0, [0, -0.05, 0], [0.05, 0.5, 0.05], [0, 0, 90], { parent: pair, glow: 1.6, shadow: false });
  const rg = ring(b, LILAC, [0, 0, 0], 0.72, g, { thin: true, glow: 1.5, th: 2, rot: [90, 0, 0] });
  b.a(rg, 'spin', { ax: 'z', sp: 2 });
  for (const sd of [-1, 1]) {
    const f = orb(b, LILAC, [sd * 0.3, -0.85, 0], [0.24, 0.16, 0.3], g);
    b.a(f, 'walkLift', { amp: 0.12, ph: sd > 0 ? 0 : Math.PI });
  }
};
M.twinklet = (b) => {
  const g = b.g([0, 0.6, 0]);
  b.a(g, 'walkBob', { amp: 0.3 });
  starSprite(b, g, [0, 0, 0], BUTTER, 0.9, 0);
  for (const sd of [-1, 1]) {
    const f = orb(b, LILAC, [sd * 0.2, -0.5, 0], [0.18, 0.12, 0.24], g);
    b.a(f, 'walkLift', { amp: 0.1, ph: sd > 0 ? 0 : Math.PI });
  }
};

// ---------------------------------------------------------------- Mossback
M.mossback = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  const shell = b.g([0, 0.62, -0.05], null, g);
  b.a(shell, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.p('hemi', 0x8a6a3a, [0, 0, 0], [1.8, 1.4, 1.9], null, { parent: shell, gloss: true });
  around(6, (a) => b.p('hex', 0x6e5228, [Math.cos(a) * 0.55, 0.38, Math.sin(a) * 0.58], [0.4, 0.06, 0.4], [Math.sin(a) * 40, 0, -Math.cos(a) * 40], { parent: shell, flat: true }));
  around(5, (a, i) => b.p('ico1', i % 2 ? LEAF : 0x5aa84a, [Math.cos(a) * 0.45, 0.6, Math.sin(a) * 0.45], [0.55, 0.3, 0.5], null, { parent: shell, flat: true }));
  b.p('ico1', 0x7ad85a, [0, 0.78, 0], [0.7, 0.4, 0.7], null, { parent: shell, flat: true });
  for (const [x, z, c] of [[0.2, 0.15, 0xff8a7a], [-0.3, -0.1, 0xffe27a]]) {
    b.p('cyl8', 0xf4ead2, [x, 0.95, z], [0.07, 0.25, 0.07], null, { parent: shell, shadow: false });
    b.p('hemi', c, [x, 1.05, z], [0.32, 0.2, 0.32], null, { parent: shell, gloss: true });
  }
  b.p('cyl', 0x5aa84a, [0, 0.02, 0], [1.85, 0.1, 1.95], null, { parent: shell });
  const head = b.g([0, 0.55, 0.92], null, g);
  b.a(head, 'stride', { ax: 'x', amp: 0.12, r: 2, ph: 0.5 });
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.5 });
  orb(b, 0x9bd86a, [0, 0, 0], [0.62, 0.55, 0.62], head);
  beadEyes(b, head, { pos: [0, 0.08, 0.27], s: 0.9, sep: 0.13 });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.65, 0.32, sz * 0.55], { len: 0.32, th: 0.3, col: 0x9bd86a, ph: i === 0 || i === 3 ? 0 : Math.PI, amp: 0.5, joint: false }));
  orbiters(b, g, [0, 1.2, 0], 4, 1.1, (p, pos) => b.p('sphere', 0xa8ff9a, pos, 0.1, null, { parent: p, glow: 2.2 }), { sp: 1.2, bob: 0.15 });
};

// ---------------------------------------------------------------- Shy Glimmer (stealth)
M.glimmer = (b) => {
  const g = b.g([0, 0.95, 0]);
  b.a(g, 'bob', { amp: 0.15, sp: 2.2 });
  b.a(g, 'wobble', { amp: 0.1, sp: 1.6 });
  b.p('oct', 0xbff7ff, [0, 0, 0], [0.75, 1.05, 0.75], null, { parent: g, glow: 1.2, opacity: 0.55 });
  b.p('oct', 0xffffff, [0, 0, 0], 0.32, null, { parent: g, glow: 2.2 });
  const veil = b.g([0, 0.2, 0], null, g);
  b.a(veil, 'swing', { ax: 'x', amp: 0.12, sp: 2 });
  b.p('cone', LILAC, [0, 0.05, -0.05], [0.95, 0.9, 0.9], null, { parent: veil, opacity: 0.55 });
  beadEyes(b, g, { pos: [0, 0.05, 0.3], s: 0.75, sep: 0.1 });
  for (const sd of [-1, 1]) {
    const hd = b.g([sd * 0.42, -0.08, 0.32], null, g);
    b.a(hd, 'fidget', { ax: 'y', amp: 0.12, prop: 'pos', r: rnd(2.5, 4), dur: 0.6 });
    orb(b, 0xe8fbff, [0, 0, 0], 0.2, hd, { opacity: 0.7 });
  }
  orbiters(b, g, [0, 0, 0], 4, 0.75, (p, pos) => b.p('star4', 0xffffff, pos, 0.12, null, { parent: p, glow: 2 }), { sp: -1.8 });
};

// ================================================================ MINIBOSSES
// Grand Bloblet: a wobbling jelly king packed with little bubbles; bounces to stun.
M.grandbloblet = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.22 });
  const jelly = b.g([0, 1.0, 0], null, g);
  b.a(jelly, 'breathe', { amp: 0.06, sp: 2.4 });
  b.a(jelly, 'act', { prop: 'scale', amp: 0.12, when: 'stomp' });
  const squish = b.g([0, 0, 0], null, jelly);
  b.a(squish, 'stride', { ax: 'z', amp: 0.08, r: 1 });
  orb(b, MINT, [0, 0, 0], [1.9, 1.6, 1.8], squish, { opacity: 0.88 });
  orb(b, 0xc8ffdc, [0.25, 0.4, 0.3], [0.7, 0.4, 0.6], squish, { opacity: 0.5 });
  for (let i = 0; i < 5; i++) {
    const bub = b.p('sphere', i % 2 ? 0xdfffe9 : MINT2, [Math.cos(i * 1.3) * 0.45, -0.25 + (i % 3) * 0.22, Math.sin(i * 1.3) * 0.35 - 0.1], 0.18 + (i % 2) * 0.1, null, { parent: squish, shadow: false });
    b.a(bub, 'float', { amp: 0.08, sp: 1.5 + i * 0.3 });
  }
  const face = b.g([0, 0.1, 0.86], null, squish);
  b.a(face, 'act', { ax: 'x', amp: -0.25, when: 'stomp|summon' });
  beadEyes(b, face, { pos: [0, 0.12, 0], s: 1.6, sep: 0.24, brow: MINT2, browTilt: -12 });
  b.p('arc', INK, [0, -0.18, 0.02], [0.24, 0.18, 0.6], [0, 0, 180], { parent: face, shadow: false });
  for (const sd of [-1, 1]) b.p('sphere', PINK, [sd * 0.42, -0.08, -0.02], [0.2, 0.1, 0.06], null, { parent: face, shadow: false });
  // leafy crown
  const crown = b.g([0, 0.8, 0], null, squish);
  b.a(crown, 'swing', { ax: 'z', amp: 0.12, sp: 2 });
  ring(b, GOLD, [0, 0, 0], 0.4, crown, { thin: true, th: 2.64 });
  around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.4, 0.2, Math.sin(a) * 0.4], [0.14, 0.34, 0.14], null, { parent: crown, gloss: true }));
  around(5, (a) => b.p('sphere', PINK, [Math.cos(a) * 0.4, 0.4, Math.sin(a) * 0.4], 0.1, null, { parent: crown, glow: 1.6, shadow: false }));
  sprout(b, crown, [0, 0.05, 0], 2);
  // jelly arms that rise for the bounce
  for (const sd of [-1, 1]) {
    const ar = b.g([sd * 0.95, 0.9, 0.1], null, g);
    b.a(ar, 'act', { ax: 'z', amp: sd * 1.1, when: 'stomp|summon' });
    const sw = b.g([0, 0, 0], null, ar);
    b.a(sw, 'swing', { ax: 'x', amp: 0.25, sp: 2.4, ph: sd });
    orb(b, MINT2, [sd * 0.18, -0.15, 0], 0.42, sw);
    orb(b, MINT, [sd * 0.28, -0.5, 0.05], 0.5, sw);
  }
  for (const sd of [-1, 1]) {
    const f = orb(b, MINT2, [sd * 0.55, 0.14, 0.1], [0.55, 0.3, 0.65], b.root);
    b.a(f, 'walkLift', { amp: 0.2, ph: sd > 0 ? 0 : Math.PI });
  }
  const halo = orbiters(b, g, [0, 1.0, 0], 6, 1.4, (p, pos) => b.p('sphere', 0xdfffe9, pos, 0.16, null, { parent: p, glow: 1.4 }), { sp: 1.2 });
  b.a(halo, 'act', { prop: 'scale', amp: 0.4, when: 'summon' });
};

// Briar Brute: a hulking bark ogre wrapped in thorny vines; hurls thorn bundles.
M.briarbrute = (b) => {
  const BARK = 0x7a5030, BARK2 = 0x9a6a44, THORN = 0xe8dccb, VINE = 0x4f9e35;
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.12 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.42, 0.95, 0], { len: 0.95, th: 0.38, col: BARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.45, geo: 'cyl8', footGeo: 'box', footCol: BARK2 });
  const up = b.g([0, 0.95, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.08, r: 1 });
  b.a(up, 'act', { ax: 'y', amp: -0.6, when: 'snipe' });
  const torso = b.g([0, 0.75, 0], [10, 0, 0], up);
  b.a(torso, 'breathe', { amp: 0.04, sp: 1.8 });
  b.p('cyl8', BARK, [0, 0, 0], [1.25, 1.2, 1.0], null, { parent: torso });
  b.p('ico1', VINE, [0, 0.62, -0.05], [1.3, 0.5, 1.05], null, { parent: torso, flat: true });
  for (let k = 0; k < 3; k++) b.p('torusThin', VINE, [0, -0.35 + k * 0.32, 0], [1.32, 1.06, 2.2], [90 + (k - 1) * 14, 0, k * 25], { parent: torso, shadow: false });
  around(9, (a, i) => b.p('cone', THORN, [Math.cos(a) * 0.62, -0.3 + (i % 3) * 0.3, Math.sin(a) * 0.52], [0.1, 0.32, 0.1], [Math.sin(a) * 70, 0, -Math.cos(a) * 70], { parent: torso, shadow: false }));
  const heart = core(b, torso, [0, 0.05, 0.5], 0xff6b9b, 0.28, { sp: 2.4 });
  const head = b.g([0, 0.95, 0.15], null, torso);
  b.a(head, 'glance', { ax: 'y', amp: 0.35, sp: 0.4 });
  b.a(head, 'act', { ax: 'x', amp: -0.35, when: 'snipe|summon' });
  b.p('dod', BARK2, [0, 0, 0], [0.75, 0.6, 0.7], null, { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.05, 0.34], col: 0xffe066, s: 1.1 });
  b.p('box', 0x3a2414, [0, -0.17, 0.33], [0.32, 0.06, 0.04], null, { parent: head, shadow: false });
  for (const sd of [-1, 1]) {
    const hn = b.g([sd * 0.25, 0.25, -0.05], [0, 0, -sd * 30], head);
    b.p('cyl8', BARK, [0, 0.3, 0], [0.09, 0.6, 0.09], null, { parent: hn });
    b.p('cyl8', BARK, [sd * 0.12, 0.5, 0], [0.06, 0.3, 0.06], [0, 0, -sd * 45], { parent: hn, shadow: false });
    b.p('leaf', VINE, [sd * 0.18, 0.62, 0], [0.22, 0.3, 1], [0, 0, -sd * 40], { parent: hn, shadow: false });
  }
  // arms: the right one winds up and hurls (snipe)
  [-1, 1].forEach((sd) => {
    const A = arm(b, torso, [sd * 0.78, 0.4, 0], { sd, len: 1.25, th: 0.32, col: BARK, fistCol: BARK2, geo: 'cyl8', spread: 14, elbow: 24, flat: true, fistK: 1.9,
      act: sd > 0 ? [{ ax: 'x', amp: -2.4, when: 'snipe' }] : [{ ax: 'z', amp: -0.5, when: 'summon' }] });
    around(3, (a) => b.p('cone', THORN, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0.1], [0.08, 0.26, 0.08], [0, 0, a * R2D - 90], { parent: A.hand, shadow: false }));
    if (sd > 0) {
      const bundle = b.g([0, 0.2, 0.25], null, A.hand);
      b.a(bundle, 'act', { prop: 'scale', amp: 0.6, when: 'snipe' });
      b.p('ico', VINE, [0, 0, 0], 0.4, null, { parent: bundle, flat: true });
      around(5, (a) => b.p('cone', THORN, [Math.cos(a) * 0.2, 0.05, Math.sin(a) * 0.2], [0.07, 0.25, 0.07], [Math.sin(a) * 60, 0, -Math.cos(a) * 60], { parent: bundle, shadow: false }));
    }
  });
  around(4, (a) => {
    const bl = b.g([Math.cos(a) * 0.55, 0.55, Math.sin(a) * 0.45], null, torso);
    b.a(bl, 'pulse', { amp: 0.2, sp: 2, ph: a });
    for (let k = 0; k < 5; k++) b.p('sphere', 0xff9ec7, [Math.cos(k * 1.26) * 0.08, 0, Math.sin(k * 1.26) * 0.08], [0.1, 0.04, 0.1], null, { parent: bl, shadow: false });
  }, 0.4);
};

// ================================================================ FINAL BOSS
// The Thornhorn King: a crowned bramble titan with an antler crown, flowering heart, vine cape
// and a living staff. Stomps with both fists, raises the staff to summon, blooms in phase 2.
M.thornhorn = (b) => {
  const BARK = 0x6e4628, BARK2 = 0x8f5f38, BARK3 = 0x56361e, MOSS = 0x5fb84a, MOSS2 = 0x4a9a3a, THORN = 0xf0e4d0, ROSE = 0xff5a8a, PETAL = 0xffb3cf;
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  // legs: thick root-legs with gnarled feet
  for (const sd of [-1, 1]) {
    const L = leg(b, g, [sd * 0.5, 1.15, 0], { len: 1.15, th: 0.46, col: BARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.38, geo: 'cyl8', jointCol: MOSS2, foot: false });
    b.p('dod', BARK3, [0, -0.55, 0.12], [0.75, 0.35, 0.95], null, { parent: L.knee, flat: true });
    around(3, (a) => b.p('cone', BARK3, [Math.cos(a) * 0.12, -0.62, 0.5], [0.12, 0.35, 0.12], [90, 0, 0], { parent: L.knee, shadow: false }), 0);
  }
  const up = b.g([0, 1.15, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.a(up, 'act', { ax: 'x', amp: -0.25, when: 'stomp' });
  b.a(up, 'hit', { ax: 'x', amp: -0.08 });
  // pelvis + torso
  b.p('dod', BARK2, [0, 0.15, 0], [1.2, 0.6, 0.95], null, { parent: up, flat: true });
  const torso = b.g([0, 1.05, 0], [8, 0, 0], up);
  b.a(torso, 'breathe', { amp: 0.035, sp: 1.4 });
  b.p('cyl8', BARK, [0, 0, 0], [1.55, 1.45, 1.15], null, { parent: torso });
  b.p('cyl8', BARK2, [0, 0.15, 0.08], [1.25, 1.0, 1.05], null, { parent: torso });
  for (let k = 0; k < 4; k++) b.p('box', BARK3, [(k - 1.5) * 0.3, 0, 0.58], [0.06, 1.2, 0.04], [0, 0, (k - 1.5) * 6], { parent: torso, shadow: false });
  for (let k = 0; k < 3; k++) b.p('torusThin', MOSS2, [0, -0.45 + k * 0.38, 0], [1.62, 1.22, 2.6], [90 + (k - 1) * 12, 0, k * 30 - 30], { parent: torso, shadow: false });
  // flowering heart
  const heart = b.g([0, 0.1, 0.62], null, torso);
  b.a(heart, 'pulse', { amp: 0.12, sp: 1.8 });
  around(6, (a) => b.p('sphere', ROSE, [Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0], [0.24, 0.24, 0.1], null, { parent: heart, gloss: true }));
  core(b, heart, [0, 0, 0.06], 0xffe066, 0.2, { sp: 3 });
  const crack = b.g([0, 0, 0], null, torso);
  b.a(crack, 'p2', { amp: 1 });
  for (let k = 0; k < 6; k++) b.p('box', 0xff4a7a, [Math.cos(k) * 0.5, -0.4 + k * 0.15, 0.58], [0.05, 0.4, 0.03], [0, 0, k * 30], { parent: crack, glow: 2.6, shadow: false });
  // shoulders: mossy boulders with flowers
  for (const sd of [-1, 1]) {
    const sh = b.g([sd * 0.95, 0.6, 0], null, torso);
    b.a(sh, 'float', { amp: 0.04, sp: 1.3 });
    b.p('dod', 0x9a9488, [0, 0, 0], [0.85, 0.65, 0.8], null, { parent: sh, flat: true });
    b.p('ico1', MOSS, [0, 0.3, 0], [0.8, 0.3, 0.7], null, { parent: sh, flat: true });
    around(4, (a, i) => b.p('sphere', [PETAL, 0xffe066, 0xffffff][i % 3], [Math.cos(a) * 0.25, 0.46, Math.sin(a) * 0.22], 0.12, null, { parent: sh, shadow: false }));
    around(3, (a) => b.p('cone', THORN, [Math.cos(a) * 0.35, 0.1, Math.sin(a) * 0.3], [0.1, 0.35, 0.1], [Math.sin(a) * 70, 0, -Math.cos(a) * 70], { parent: sh, shadow: false }));
  }
  // arms (stomp: both raise and slam; summon: staff hand lifts)
  const arms = [-1, 1].map((sd) => arm(b, torso, [sd * 1.05, 0.35, 0], {
    sd, len: 1.55, th: 0.38, col: BARK, foreCol: BARK2, fistCol: BARK3, geo: 'cyl8', spread: 16, elbow: 22, flat: true, fistK: 1.9,
    act: [{ ax: 'z', amp: sd * 2.2, when: 'stomp' }, ...(sd < 0 ? [{ ax: 'x', amp: -1.6, when: 'summon' }] : [])],
  }));
  arms.forEach((A) => {
    for (let k = 0; k < 2; k++) b.p('torusThin', MOSS2, [0, -0.3 - k * 0.35, 0], [0.44, 0.44, 2.2], [90 + (k ? 15 : -15), 0, 0], { parent: A.sw, shadow: false });
    around(4, (a) => b.p('cone', THORN, [Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32], [0.09, 0.3, 0.09], [Math.sin(a) * 80, 0, -Math.cos(a) * 80], { parent: A.hand, shadow: false }));
  });
  // living staff in the left hand
  const staff = b.g([0, 0, 0.5], [12, 0, 0], arms[0].hand);
  b.p('cyl8', BARK3, [0, 0.5, 0], [0.12, 3.0, 0.12], null, { parent: staff });
  b.p('box', BARK3, [0, 0, -0.25], [0.18, 0.18, 0.5], null, { parent: staff });
  for (let k = 0; k < 3; k++) b.p('torusThin', MOSS, [0, k * 0.6 - 0.2, 0], [0.22, 0.22, 2.4], [90 + (k % 2 ? 20 : -20), 0, 0], { parent: staff, shadow: false });
  const bloom = b.g([0, 2.05, 0], null, staff);
  b.a(bloom, 'spin', { sp: 1.2 });
  b.a(bloom, 'act', { prop: 'scale', amp: 0.7, when: 'summon' });
  around(5, (a) => b.p('leaf', PETAL, [Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18], [0.3, 0.45, 1], [-60, -a * R2D + 90, 0], { parent: bloom, shadow: false }));
  core(b, bloom, [0, 0.05, 0], 0xffe066, 0.22, { sp: 4 });
  // head + antler crown
  const head = b.g([0, 1.15, 0.12], null, torso);
  b.a(head, 'glance', { ax: 'y', amp: 0.35, sp: 0.3 });
  b.a(head, 'act', { ax: 'x', amp: -0.45, when: 'stomp|roar|summon' });
  b.p('dod', BARK2, [0, 0, 0], [0.85, 0.75, 0.8], null, { parent: head, flat: true });
  b.p('box', BARK3, [0, 0.12, 0.38], [0.7, 0.12, 0.12], [-10, 0, 0], { parent: head });
  glowEyes(b, head, { pos: [0, 0.0, 0.38], col: 0xffe066, s: 1.25, tilt: 14 });
  b.p('box', 0x2a160a, [0, -0.22, 0.37], [0.36, 0.08, 0.04], null, { parent: head, shadow: false });
  b.p('ico1', MOSS, [0, -0.35, 0.18], [0.7, 0.35, 0.5], null, { parent: head, flat: true });
  for (const sd of [-1, 1]) {
    const an = b.g([sd * 0.3, 0.3, -0.05], [0, 0, -sd * 25], head);
    b.a(an, 'swing', { ax: 'z', amp: 0.05, sp: 1.1, ph: sd });
    b.p('cyl8', BARK, [0, 0.55, 0], [0.13, 1.1, 0.13], null, { parent: an });
    b.p('cyl8', BARK, [sd * 0.25, 0.95, 0], [0.1, 0.6, 0.1], [0, 0, -sd * 45], { parent: an });
    b.p('cyl8', BARK, [-sd * 0.15, 0.85, 0], [0.08, 0.45, 0.08], [0, 0, sd * 40], { parent: an });
    b.p('cyl8', BARK, [sd * 0.45, 1.25, 0], [0.07, 0.4, 0.07], [0, 0, -sd * 20], { parent: an });
    for (const [x, y] of [[sd * 0.5, 1.45], [-sd * 0.25, 1.05], [0, 1.15]]) b.p('leaf', MOSS, [x, y, 0], [0.24, 0.32, 1], [0, 0, -sd * 30], { parent: an, shadow: false });
    b.p('sphere', PETAL, [sd * 0.5, 1.45, 0.06], 0.1, null, { parent: an, glow: 1.4, shadow: false });
  }
  // golden crown
  const crown = b.g([0, 0.5, 0], null, head);
  b.a(crown, 'float', { amp: 0.04, sp: 1.6 });
  ring(b, GOLD, [0, 0, 0], 0.42, crown, { thin: true, th: 3.08 });
  around(6, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.42, 0.2, Math.sin(a) * 0.42], [0.13, 0.38, 0.13], null, { parent: crown, gloss: true }));
  around(6, (a) => b.p('oct', ROSE, [Math.cos(a) * 0.42, 0.05, Math.sin(a) * 0.42], 0.1, null, { parent: crown, glow: 2, shadow: false }), 0.5);
  // vine cape
  const cape = b.g([0, 0.55, -0.55], [6, 0, 0], torso);
  b.a(cape, 'stride', { ax: 'x', amp: 0.1, r: 1, ph: 1 });
  b.a(cape, 'act', { ax: 'x', amp: -0.4, when: 'stomp' });
  for (let k = -2; k <= 2; k++) {
    const strand = b.g([k * 0.28, 0, 0], null, cape);
    b.a(strand, 'swing', { ax: 'x', amp: 0.1, sp: 1.6, ph: k });
    b.p('box', k % 2 ? MOSS2 : MOSS, [0, -0.9, 0], [0.26, 1.9, 0.06], [0, 0, k * 3], { parent: strand });
    b.p('leaf', MOSS, [0, -1.85, 0], [0.3, 0.4, 1], [180, 0, 0], { parent: strand, shadow: false });
  }
  // fireflies and phase-2 petal storm
  orbiters(b, g, [0, 2.6, 0], 7, 2.2, (p, pos) => b.p('sphere', 0xfff6a0, pos, 0.1, null, { parent: p, glow: 3 }), { sp: 0.8, bob: 0.3 });
  const storm = orbiters(b, g, [0, 2.2, 0], 10, 2.8, (p, pos, a) => b.p('leaf', PETAL, pos, [0.25, 0.35, 1], [a * 40, a * R2D, 30], { parent: p, glow: 1.4, shadow: false }), { sp: 2.2 });
  b.a(storm, 'p2', { amp: 1 });
};
