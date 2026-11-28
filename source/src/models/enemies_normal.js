// NORMAL - Clockwork Brigade: brass, teal and red enamel wind-up machines full of moving gears.
import { INK, GOLD, WHITE, TAU, R2D, rnd, around, orb, ring, beadEyes, glowEyes, leg, arm, wing, chain, puffs, orbiters, core, grip } from './enemy_kit.js';

export const M = {};
const BRASS = 0xd9a441, BRASS2 = 0xb8862e, TEAL = 0x2fa39a, TEAL2 = 0x1f7a73, RED = 0xc8463a, STEEL = 0x9aa3b4, DARK = 0x3a3f4a, CREAM = 0xf4ead2;

const windKey = (b, parent, pos, s = 1, sp = 3) => {
  const k = b.g(pos, null, parent);
  b.a(k, 'spin', { ax: 'z', sp });
  b.p('cyl8', BRASS2, [0, 0, -0.12 * s], [0.07 * s, 0.3 * s, 0.07 * s], [90, 0, 0], { parent: k });
  for (const sd of [-1, 1]) b.p('torus', BRASS, [sd * 0.16 * s, 0, -0.28 * s], [0.28 * s, 0.28 * s, 0.6], [0, 0, 0], { parent: k });
  return k;
};
const gear = (b, parent, pos, s, col, sp, rot = [0, 0, 0]) => {
  const g = b.g(pos, rot, parent);
  b.a(g, 'spin', { ax: 'z', sp });
  b.p('gear', col, [0, 0, 0], [s, s, 1], null, { parent: g, gloss: true });
  return g;
};

// ---------------------------------------------------------------- Cog Walker
M.cogwalker = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.2, 0.62, 0], { len: 0.62, th: 0.16, col: DARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.6, geo: 'cyl8', jointCol: BRASS, footCol: DARK, footGeo: 'box' });
  const bod = b.g([0, 0.62, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.07, r: 1 });
  b.p('cyl', RED, [0, 0.42, 0], [0.72, 0.75, 0.62], null, { parent: bod, gloss: true });
  ring(b, BRASS, [0, 0.1, 0], 0.36, bod, { thin: true, th: 1.76 });
  ring(b, BRASS, [0, 0.76, 0], 0.36, bod, { thin: true, th: 1.76 });
  b.p('box', CREAM, [0, 0.45, 0.31], [0.1, 0.55, 0.03], null, { parent: bod, shadow: false });
  gear(b, bod, [0, 0.45, 0.33], 0.32, BRASS, 2.5);
  windKey(b, bod, [0, 0.5, -0.32], 1, 3);
  const head = b.g([0, 1.08, 0], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.6 });
  orb(b, CREAM, [0, 0, 0], 0.48, head);
  beadEyes(b, head, { pos: [0, 0.02, 0.21], s: 0.7, sep: 0.09 });
  b.p('cyl', RED, [0, 0.27, 0], [0.4, 0.22, 0.4], null, { parent: head });
  b.p('cyl', DARK, [0, 0.17, 0.05], [0.48, 0.03, 0.5], null, { parent: head });
  const pl = b.g([0, 0.4, 0], null, head);
  b.a(pl, 'stride', { ax: 'x', amp: 0.25, r: 2 });
  b.p('leaf', 0xffffff, [0, 0.12, -0.06], [0.14, 0.32, 1], [-20, 0, 0], { parent: pl });
  for (const sd of [-1, 1]) {
    const A = arm(b, bod, [sd * 0.42, 0.72, 0], { sd, len: 0.6, th: 0.13, col: RED, fistCol: CREAM, spread: 10, elbow: 30 });
    if (sd > 0) b.p('cyl8', 0x8a5a34, [0, 0.3, 0], [0.05, 0.9, 0.05], null, { parent: grip(b, A.hand, 30, 0.1) });
  }
};

// ---------------------------------------------------------------- Spring Runner
M.springrunner = (b) => {
  const g = b.g();
  const pogo = b.g([0, 0.35, 0], null, g);
  b.a(pogo, 'stride', { ax: 'x', amp: 0.25, r: 2, ph: 0.6 });
  const coil = b.g([0, 0, 0], null, pogo);
  b.a(coil, 'walkBob', { amp: 0.3 });
  for (let k = 0; k < 5; k++) b.p('torus', k % 2 ? BRASS : BRASS2, [0, 0.05 + k * 0.13, 0], [0.4, 0.4, 0.9], [90, 0, 0], { parent: pogo });
  b.p('cyl', DARK, [0, 0, 0], [0.4, 0.08, 0.4], null, { parent: pogo });
  const top = b.g([0, 0.58, 0], null, pogo);
  b.a(top, 'walkBob', { amp: 0.3 });
  orb(b, TEAL, [0, 0.3, 0], [0.75, 0.62, 0.72], top);
  ring(b, BRASS, [0, 0.3, 0], 0.37, top, { thin: true, th: 1.54 });
  const goggles = b.g([0, 0.4, 0.3], null, top);
  for (const sd of [-1, 1]) {
    b.p('cyl', BRASS, [sd * 0.14, 0, 0], [0.2, 0.1, 0.2], [90, 0, 0], { parent: goggles });
    b.p('cyl', 0x8ff4ff, [sd * 0.14, 0, 0.05], [0.15, 0.02, 0.15], [90, 0, 0], { parent: goggles, glow: 1.8, shadow: false });
  }
  b.p('box', DARK, [0, 0, -0.05], [0.6, 0.05, 0.05], null, { parent: goggles, shadow: false });
  const scarf = b.g([0, 0.15, -0.3], null, top);
  b.a(scarf, 'swing', { ax: 'x', amp: 0.35, sp: 9 });
  b.p('box', RED, [0, 0, -0.25], [0.14, 0.05, 0.55], [-15, 0, 0], { parent: scarf });
  for (const sd of [-1, 1]) {
    const ar = b.g([sd * 0.38, 0.3, 0], [0, 0, sd * 50], top);
    b.a(ar, 'stride', { ax: 'x', amp: 0.6, r: 2, ph: sd });
    orb(b, BRASS2, [0, -0.15, 0], [0.14, 0.3, 0.14], ar);
    orb(b, CREAM, [0, -0.33, 0], 0.16, ar);
  }
};

// ---------------------------------------------------------------- Bolt Swarmling
M.swarmbolt = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.12 });
  const bod = b.g([0, 0.42, 0], [-80, 0, 0], g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.2, r: 2 });
  b.p('hex', STEEL, [0, 0.32, 0], [0.55, 0.22, 0.55], null, { parent: bod, flat: true });
  b.p('cyl8', 0x7a8394, [0, 0, 0], [0.22, 0.5, 0.22], null, { parent: bod });
  for (let k = 0; k < 3; k++) b.p('torus', 0x6a7282, [0, -0.15 + k * 0.12, 0], [0.24, 0.24, 0.5], [90, 0, 0], { parent: bod, shadow: false });
  glowEyes(b, bod, { pos: [0, 0.43, -0.12], col: 0xffb347, s: 0.6, geo: 'sphere', size: [0.07, 0.07, 0.04], sep: 0.12, blink: false });
  for (const sd of [-1, 1]) for (const z of [-0.12, 0.12]) {
    const l = b.g([sd * 0.15, 0.2, z], null, g);
    b.a(l, 'walk', { ax: 'x', amp: 0.8, ph: (sd > 0) === z > 0 ? 0 : Math.PI });
    b.p('cyl8', DARK, [sd * 0.08, -0.08, 0], [0.04, 0.26, 0.04], [0, 0, sd * 35], { parent: l, shadow: false });
  }
};

// ---------------------------------------------------------------- Gyro Drone (flying)
M.gyrodrone = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.12, sp: 2.5 });
  b.a(g, 'wobble', { amp: 0.08, sp: 1.7 });
  orb(b, TEAL, [0, 0, 0], [0.9, 0.55, 1.05], g);
  ring(b, BRASS, [0, 0, 0], 0.48, g, { thin: true, th: 1.76 });
  const eye = b.g([0, -0.05, 0.52], null, g);
  b.a(eye, 'glance', { ax: 'y', amp: 0.5, sp: 0.8 });
  b.p('cyl', DARK, [0, 0, 0], [0.32, 0.12, 0.32], [90, 0, 0], { parent: eye });
  core(b, eye, [0, 0, 0.07], 0xff4a3a, 0.16, { sp: 6 });
  for (const sd of [-1, 1]) {
    b.p('box', BRASS2, [sd * 0.62, 0.05, 0], [0.5, 0.06, 0.12], null, { parent: g });
    const rot = b.g([sd * 0.9, 0.18, 0], null, g);
    b.p('cyl8', DARK, [0, -0.06, 0], [0.08, 0.16, 0.08], null, { parent: rot });
    const bl = b.g([0, 0.03, 0], null, rot);
    b.a(bl, 'spin', { sp: sd * 22 });
    b.p('box', CREAM, [0, 0, 0], [0.95, 0.025, 0.12], null, { parent: bl });
    b.p('cyl', 0xffffff, [0, 0.01, 0], [0.95, 0.01, 0.95], null, { parent: bl, opacity: 0.2, shadow: false });
  }
  const claw = b.g([0, -0.3, 0.1], null, g);
  b.a(claw, 'swing', { ax: 'x', amp: 0.3, sp: 2 });
  b.p('cyl8', DARK, [0, -0.15, 0], [0.05, 0.3, 0.05], null, { parent: claw, shadow: false });
  for (const sd of [-1, 1]) b.p('cone', BRASS, [sd * 0.06, -0.35, 0], [0.05, 0.16, 0.05], [180, 0, -sd * 25], { parent: claw, shadow: false });
  const ant = b.g([0.15, 0.25, -0.3], null, g);
  b.a(ant, 'swing', { ax: 'x', amp: 0.2, sp: 4 });
  b.p('cyl8', DARK, [0, 0.18, 0], [0.025, 0.36, 0.025], null, { parent: ant, shadow: false });
  const tip = b.p('sphere', 0xff4a3a, [0, 0.38, 0], 0.06, null, { parent: ant, glow: 3 });
  b.a(tip, 'blink', { r: 0.8 });
};

// ---------------------------------------------------------------- Brass Brute
M.brassbrute = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.12 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.34, 0.55, -0.15], { len: 0.55, th: 0.3, col: DARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.45, geo: 'cyl8', jointCol: BRASS, footGeo: 'box', footCol: BRASS2 });
  const up = b.g([0, 0.6, 0], [14, 0, 0], g);
  b.a(up, 'stride', { ax: 'z', amp: 0.08, r: 1 });
  b.a(up, 'breathe', { amp: 0.04, sp: 3 });
  b.p('cyl', BRASS, [0, 0.55, 0], [1.25, 1.0, 1.05], null, { parent: up, gloss: true });
  ring(b, BRASS2, [0, 0.12, 0], 0.62, up, { thin: true, th: 2.2 });
  ring(b, BRASS2, [0, 1.0, 0], 0.62, up, { thin: true, th: 2.2 });
  around(10, (a) => b.p('sphere', 0xf2d48a, [Math.cos(a) * 0.62, 0.55, Math.sin(a) * 0.52], 0.07, null, { parent: up, shadow: false }));
  // chest gauges
  for (const sd of [-1, 1]) {
    const gg = b.g([sd * 0.22, 0.62, 0.52], null, up);
    b.p('cyl', CREAM, [0, 0, 0], [0.26, 0.04, 0.26], [90, 0, 0], { parent: gg });
    const n = b.g([0, 0, 0.03], null, gg);
    b.a(n, 'swing', { ax: 'z', amp: 0.8, sp: 2 + sd });
    b.p('box', RED, [0, 0.05, 0], [0.02, 0.11, 0.01], null, { parent: n, shadow: false });
  }
  // smokestacks
  for (const sd of [-1, 1]) {
    b.p('cyl', DARK, [sd * 0.42, 1.25, -0.25], [0.2, 0.5, 0.2], null, { parent: up });
    puffs(b, up, [sd * 0.42, 1.65, -0.25], 0x6b6f78, 2, 0.8);
  }
  const head = b.g([0, 1.15, 0.38], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.5 });
  b.p('box', BRASS2, [0, 0, 0], [0.5, 0.36, 0.4], null, { parent: head });
  glowEyes(b, head, { pos: [0, 0.03, 0.21], col: 0xffb347, s: 0.8, sep: 0.1 });
  b.p('box', DARK, [0, -0.12, 0.21], [0.3, 0.04, 0.02], null, { parent: head, shadow: false });
  for (const sd of [-1, 1]) {
    const A = arm(b, up, [sd * 0.75, 0.85, 0.05], { sd, len: 1.25, th: 0.26, col: TEAL, foreCol: BRASS, fistCol: BRASS2, geo: 'cyl8', spread: 18, elbow: 30, fistK: 2.2, swing: 0.5 });
    ring(b, BRASS, [0, -0.6, 0], 0.16, A.sw, { thin: true, th: 2.2 });
    gear(b, A.sw, [sd * 0.15, 0, 0], 0.3, BRASS, 3 * sd, [0, 90, 0]);
  }
};

// ---------------------------------------------------------------- Tin Shieldbearer
M.shieldbearer = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.2, 0.6, 0], { len: 0.6, th: 0.17, col: STEEL, ph: sd > 0 ? 0 : Math.PI, amp: 0.5, geo: 'cyl8', jointCol: DARK, footGeo: 'box', footCol: DARK });
  const bod = b.g([0, 0.6, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.p('cyl', STEEL, [0, 0.42, 0], [0.7, 0.8, 0.58], null, { parent: bod, gloss: true });
  b.p('cyl', TEAL, [0, 0.42, 0], [0.72, 0.25, 0.6], null, { parent: bod });
  const head = b.g([0, 1.1, 0], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.25, sp: 0.5 });
  b.p('cyl', STEEL, [0, 0, 0], [0.46, 0.44, 0.46], null, { parent: head, gloss: true });
  b.p('hemi', STEEL, [0, 0.22, 0], [0.46, 0.3, 0.46], null, { parent: head, gloss: true });
  b.p('box', 0x15191f, [0, 0.03, 0.22], [0.32, 0.08, 0.04], null, { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.03, 0.24], col: 0x8ff4ff, s: 0.6, sep: 0.08 });
  const pl = b.g([0, 0.4, 0], null, head);
  b.a(pl, 'stride', { ax: 'x', amp: 0.2, r: 2 });
  b.p('box', RED, [0, 0.12, -0.04], [0.05, 0.25, 0.3], null, { parent: pl });
  // big tower shield
  const sh = b.g([-0.18, 0.5, 0.48], [0, -8, 0], bod);
  b.a(sh, 'stride', { ax: 'y', amp: 0.08, r: 1 });
  b.a(sh, 'hit', { ax: 'x', amp: -0.25 });
  b.p('box', TEAL, [0, 0, 0], [0.85, 1.15, 0.1], null, { parent: sh, gloss: true });
  b.p('box', BRASS, [0, 0, 0.06], [0.7, 1.0, 0.03], null, { parent: sh });
  b.p('box', TEAL2, [0, 0, 0.08], [0.12, 0.92, 0.03], null, { parent: sh, shadow: false });
  b.p('box', TEAL2, [0, 0.1, 0.08], [0.6, 0.12, 0.03], null, { parent: sh, shadow: false });
  around(6, (a) => b.p('sphere', CREAM, [Math.cos(a) * 0.32, Math.sin(a) * 0.48, 0.07], 0.05, null, { parent: sh, shadow: false }));
  const glowR = ring(b, 0x9fe8ff, [0, 0, 0.12], 0.5, sh, { rot: [0, 0, 0], thin: true, glow: 1.6, th: 2 });
  b.a(glowR, 'pulse', { amp: 0.06, sp: 3 });
  // spear on the shoulder
  const A = arm(b, bod, [0.42, 0.72, 0], { sd: 1, len: 0.62, th: 0.13, col: STEEL, fistCol: DARK, spread: 8, elbow: 60, swing: 0.25 });
  const sp = grip(b, A.hand, 45, 0.12);
  b.p('cyl8', 0x8a5a34, [0, 0.4, 0], [0.05, 1.6, 0.05], [-15, 0, 0], { parent: sp });
  b.p('cone', STEEL, [0, 1.22, -0.2], [0.1, 0.3, 0.1], [-15, 0, 0], { parent: sp, gloss: true });
};

// ---------------------------------------------------------------- Wind-up Scout (stealth)
M.windscout = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.12 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.17, 0.55, 0], { len: 0.55, th: 0.12, col: DARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.7, geo: 'cyl8', jointCol: BRASS2, footCol: DARK });
  const bod = b.g([0, 0.55, 0], [18, 0, 0], g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.08, r: 1 });
  orb(b, 0x4a5568, [0, 0.4, 0], [0.5, 0.7, 0.42], bod);
  windKey(b, bod, [0, 0.45, -0.24], 0.8, 5);
  const cloak = b.g([0, 0.8, -0.05], null, bod);
  b.a(cloak, 'stride', { ax: 'x', amp: 0.15, r: 2, ph: 1 });
  b.p('cone', 0x2a3240, [0, -0.35, -0.05], [0.85, 0.95, 0.65], null, { parent: cloak, opacity: 0.7 });
  const head = b.g([0, 0.95, 0.05], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.6, sp: 0.9 });
  b.p('cone', 0x2a3240, [0, 0.12, -0.05], [0.5, 0.55, 0.5], null, { parent: head, opacity: 0.85 });
  orb(b, CREAM, [0, 0, 0.05], 0.36, head);
  glowEyes(b, head, { pos: [0, 0.02, 0.2], col: 0x8ff4ff, s: 0.55, sep: 0.07, count: 1, geo: 'sphere', size: [0.1, 0.1, 0.04] });
  const A = arm(b, bod, [0.25, 0.6, 0.05], { sd: 1, len: 0.5, th: 0.1, col: 0x4a5568, fistCol: CREAM, spread: 10, elbow: 80, swing: 0.2 });
  b.p('cyl', BRASS, [0, 0.1, 0.15], [0.1, 0.45, 0.1], [-60, 0, 0], { parent: A.hand });
  b.p('cyl', 0x8ff4ff, [0, 0.21, 0.36], [0.08, 0.02, 0.08], [-60, 0, 0], { parent: A.hand, glow: 1.8, shadow: false });
};

// ---------------------------------------------------------------- Mender Bot
M.menderbot = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  const base = b.g([0, 0.3, 0], null, g);
  b.p('cyl', DARK, [0, 0, 0], [0.75, 0.3, 0.75], null, { parent: base });
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.42, -0.05, 0], null, base);
    b.a(w, 'walkRoll', { ax: 'x', amp: 1 });
    b.p('cyl', 0x2a2e36, [0, 0, 0], [0.4, 0.12, 0.4], [0, 0, 90], { parent: w });
    b.p('box', STEEL, [0, 0, 0], [0.14, 0.38, 0.06], null, { parent: w, shadow: false });
  }
  const bod = b.g([0, 0.35, 0], null, base);
  b.a(bod, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.p('cyl', CREAM, [0, 0.3, 0], [0.7, 0.6, 0.6], null, { parent: bod, gloss: true });
  b.p('box', RED, [0, 0.32, 0.31], [0.32, 0.1, 0.03], null, { parent: bod, glow: 1.4, shadow: false });
  b.p('box', RED, [0, 0.32, 0.31], [0.1, 0.32, 0.03], null, { parent: bod, glow: 1.4, shadow: false });
  ring(b, TEAL, [0, 0.6, 0], 0.34, bod, { thin: true, th: 1.76 });
  const dome = b.g([0, 0.62, 0], null, bod);
  b.a(dome, 'glance', { ax: 'y', amp: 0.5, sp: 0.6 });
  b.p('hemi', 0x9fe8ff, [0, 0, 0], [0.55, 0.5, 0.55], null, { parent: dome, opacity: 0.6, gloss: true });
  const lamp = core(b, dome, [0, 0.12, 0], 0xff5a5a, 0.18, { sp: 5 });
  beadEyes(b, dome, { pos: [0, 0.08, 0.22], s: 0.6, sep: 0.08 });
  for (const sd of [-1, 1]) {
    const A = arm(b, bod, [sd * 0.4, 0.4, 0], { sd, len: 0.6, th: 0.1, col: STEEL, fistCol: STEEL, spread: 30, elbow: 70, swing: 0.15, act: [{ ax: 'x', amp: -1.2, when: 'heal' }] });
    b.a(A.el, 'swing', { ax: 'z', amp: 0.4, sp: 3, ph: sd });
    if (sd > 0) {
      b.p('box', STEEL, [0, -0.05, 0.12], [0.06, 0.06, 0.3], null, { parent: A.hand });
      b.p('torus', STEEL, [0, -0.05, 0.3], [0.14, 0.14, 0.6], [0, 0, 0], { parent: A.hand, shadow: false });
    } else b.p('cyl', 0x8ff4ff, [0, 0, 0.1], [0.08, 0.25, 0.08], [90, 0, 0], { parent: A.hand, glow: 1.5 });
  }
  const halo = orbiters(b, bod, [0, 0.9, 0], 4, 0.45, (p, pos) => {
    b.p('box', 0x7dff9a, pos, [0.12, 0.04, 0.04], null, { parent: p, glow: 2 });
    b.p('box', 0x7dff9a, pos, [0.04, 0.12, 0.04], null, { parent: p, glow: 2 });
  }, { sp: 1.5 });
};

// ---------------------------------------------------------------- Crank Carrier
M.crankcarrier = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  const cart = b.g([0, 0.55, 0], null, g);
  b.a(cart, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.p('cyl', BRASS, [0, 0.25, 0], [1.1, 0.95, 1.1], [0, 0, 90], { parent: cart, gloss: true });
  for (const sd of [-1, 1]) {
    ring(b, BRASS2, [sd * 0.48, 0.25, 0], 0.56, cart, { rot: [0, 90, 0], thin: true, th: 2.2 });
    const w = b.g([sd * 0.58, -0.1, 0], null, cart);
    b.a(w, 'walkRoll', { ax: 'x', amp: 1.5 });
    b.p('torus', DARK, [0, 0, 0], [0.75, 0.75, 1.4], [0, 90, 0], { parent: w });
    around(5, (a) => b.p('box', STEEL, [0, Math.cos(a) * 0.16, Math.sin(a) * 0.16], [0.05, 0.32, 0.04], [-a * R2D, 0, 0], { parent: w, shadow: false }));
  }
  // window showing the swarm inside
  b.p('cyl', 0x9fe8ff, [0, 0.3, 0.52], [0.5, 0.05, 0.5], [90, 0, 0], { parent: cart, opacity: 0.55 });
  for (let i = 0; i < 4; i++) {
    const s = b.p('hex', STEEL, [Math.cos(i * 1.6) * 0.15, 0.3 + Math.sin(i * 1.6) * 0.12, 0.42], [0.12, 0.08, 0.12], [90, 0, 0], { parent: cart, flat: true, shadow: false });
    b.a(s, 'float', { amp: 0.05, sp: 4 + i });
  }
  ring(b, BRASS2, [0, 0.3, 0.54], 0.28, cart, { rot: [0, 0, 0], thin: true, th: 1.76 });
  const crank = b.g([0.6, 0.3, -0.2], null, cart);
  b.a(crank, 'spin', { ax: 'x', sp: 4 });
  b.p('box', DARK, [0, 0.15, 0], [0.05, 0.3, 0.05], null, { parent: crank });
  b.p('cyl8', RED, [0.08, 0.3, 0], [0.06, 0.18, 0.06], [0, 0, 90], { parent: crank });
  const driver = b.g([0, 0.95, -0.15], null, cart);
  b.a(driver, 'stride', { ax: 'x', amp: 0.1, r: 2 });
  orb(b, CREAM, [0, 0, 0], 0.4, driver);
  beadEyes(b, driver, { pos: [0, 0.03, 0.17], s: 0.55, sep: 0.07 });
  b.p('cyl', RED, [0, 0.2, 0], [0.32, 0.14, 0.32], null, { parent: driver });
  puffs(b, cart, [-0.35, 0.95, -0.35], 0x6b6f78, 2, 0.7);
  b.p('cyl', DARK, [-0.35, 0.8, -0.35], [0.12, 0.3, 0.12], null, { parent: cart });
};

// ---------------------------------------------------------------- Steam Roller
M.steamroller = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.03 });
  const roll = b.g([0, 0.45, 0.65], null, g);
  b.a(roll, 'walkRoll', { ax: 'x', amp: 1 });
  b.p('cyl', DARK, [0, 0, 0], [0.9, 1.4, 0.9], [0, 0, 90], { parent: roll });
  for (const sd of [-1, 1]) ring(b, BRASS, [sd * 0.68, 0, 0], 0.46, roll, { rot: [0, 90, 0], thin: true, th: 2.86 });
  around(6, (a) => b.p('box', 0x5a6272, [0, Math.cos(a) * 0.46, Math.sin(a) * 0.46], [1.3, 0.06, 0.08], [-a * R2D, 0, 0], { parent: roll, shadow: false }));
  for (const sd of [-1, 1]) b.p('box', BRASS2, [sd * 0.74, 0.55, 0.45], [0.08, 0.55, 0.65], null, { parent: g });
  const boil = b.g([0, 0.75, -0.25], null, g);
  b.a(boil, 'breathe', { amp: 0.03, sp: 4 });
  b.p('cyl', RED, [0, 0.1, 0], [0.95, 1.25, 0.95], [90, 0, 0], { parent: boil, gloss: true });
  for (let k = 0; k < 3; k++) ring(b, BRASS, [0, 0.1, -0.45 + k * 0.45], 0.49, boil, { rot: [0, 0, 0], thin: true, th: 2.2 });
  b.p('cyl', BRASS2, [0, 0.1, 0.63], [0.8, 0.05, 0.8], [90, 0, 0], { parent: boil });
  core(b, boil, [0, 0.1, 0.66], 0xffb347, [0.4, 0.4, 0.04], { geo: 'cyl', rot: [90, 0, 0], glow: 2, sp: 4 });
  b.p('cyl', DARK, [0, 0.85, 0.25], [0.28, 0.8, 0.28], null, { parent: boil });
  b.p('cyl', DARK, [0, 1.28, 0.25], [0.4, 0.08, 0.4], null, { parent: boil });
  puffs(b, boil, [0, 1.5, 0.25], 0x8a8f98, 3, 1);
  const cab = b.g([0, 0.95, -0.95], null, g);
  b.p('box', TEAL, [0, 0, 0], [0.75, 0.7, 0.55], null, { parent: cab });
  b.p('box', TEAL2, [0, 0.4, 0], [0.85, 0.08, 0.65], null, { parent: cab });
  const drv = b.g([0, 0.15, 0.1], null, cab);
  b.a(drv, 'glance', { ax: 'y', amp: 0.4, sp: 0.5 });
  orb(b, CREAM, [0, 0, 0.15], 0.34, drv);
  beadEyes(b, drv, { pos: [0, 0.03, 0.3], s: 0.5, sep: 0.06, brow: DARK });
  for (const sd of [-1, 1]) {
    const pis = b.g([sd * 0.55, 0.7, 0.1], null, g);
    b.a(pis, 'walkBob', { amp: 0.15, ph: sd > 0 ? 0 : Math.PI / 2 });
    b.p('cyl', STEEL, [0, 0, 0], [0.12, 0.5, 0.12], [70, 0, 0], { parent: pis, gloss: true });
  }
};

// ---------------------------------------------------------------- Tick Hound
M.tickhound = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.12 });
  const bod = b.g([0, 0.75, 0], null, g);
  b.a(bod, 'stride', { ax: 'x', amp: 0.1, r: 2, ph: 0.5 });
  orb(b, BRASS, [0, 0, -0.1], [0.62, 0.55, 1.15], bod);
  for (let k = 0; k < 3; k++) ring(b, BRASS2, [0, 0, -0.45 + k * 0.32], 0.3, bod, { rot: [0, 0, 0], thin: true, th: 1.76 });
  for (const sd of [-1, 1]) {
    b.p('cyl', CREAM, [sd * 0.31, 0.02, -0.1], [0.36, 0.03, 0.36], [0, 0, 90], { parent: bod, shadow: false });
    const hd = b.g([sd * 0.33, 0.02, -0.1], null, bod);
    b.a(hd, 'spin', { ax: 'x', sp: 3 * sd });
    b.p('box', DARK, [0, 0.07, 0], [0.01, 0.14, 0.02], null, { parent: hd, shadow: false });
  }
  const head = b.g([0, 0.28, 0.62], null, bod);
  b.a(head, 'stride', { ax: 'x', amp: 0.15, r: 2, ph: 1.5 });
  b.a(head, 'glance', { ax: 'y', amp: 0.25, sp: 0.6 });
  orb(b, BRASS, [0, 0, 0], [0.48, 0.42, 0.5], head);
  b.p('box', BRASS2, [0, -0.08, 0.28], [0.26, 0.2, 0.32], null, { parent: head });
  b.p('sphere', DARK, [0, -0.02, 0.45], 0.1, null, { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.07, 0.2], col: 0xff4a3a, s: 0.7, sep: 0.13 });
  for (const sd of [-1, 1]) {
    const ear = b.g([sd * 0.18, 0.2, -0.05], [0, 0, -sd * 20], head);
    b.a(ear, 'stride', { ax: 'x', amp: 0.3, r: 2, ph: 2 });
    b.p('gear6', TEAL, [0, 0.12, 0], [0.3, 0.3, 0.6], [0, 90, 0], { parent: ear, gloss: true });
  }
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.24, 0.62, sz * 0.38], { len: 0.62, th: 0.12, col: DARK, ph: i < 2 ? (sx > 0 ? 0 : 0.6) : (sx > 0 ? Math.PI : Math.PI + 0.6), amp: 0.75, geo: 'cyl8', jointCol: BRASS2, footCol: BRASS2 }));
  chain(b, bod, [0, 0.15, -0.68], { n: 4, step: [0, 0.08, -0.14], d: 0.14, col: STEEL, col2: BRASS, tipCol: RED, ax: 'y', amp: 0.5, sp: 7, geo: 'torus' });
};

// ================================================================ MINIBOSSES
// Grand Gearwork: a walking tower of meshed gears that pries off its own cogs and hurls them.
M.grandgear = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.45, 0.9, 0], { len: 0.9, th: 0.3, col: DARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.4, geo: 'cyl8', jointCol: BRASS, footGeo: 'box', footCol: BRASS2 });
  const up = b.g([0, 0.9, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.a(up, 'act', { ax: 'y', amp: -0.5, when: 'snipe' });
  b.p('box', TEAL, [0, 0.55, 0], [1.3, 1.1, 0.8], null, { parent: up, gloss: true });
  b.p('box', BRASS2, [0, 0.55, 0.42], [1.1, 0.9, 0.05], null, { parent: up });
  // big front gear + interlocking smaller gears
  gear(b, up, [0, 0.6, 0.48], 0.95, BRASS, 0.8);
  gear(b, up, [0.5, 1.05, 0.5], 0.5, 0xe8c060, -1.6);
  gear(b, up, [-0.48, 0.2, 0.5], 0.45, 0xe8c060, -1.7);
  core(b, up, [0, 0.6, 0.56], 0xffb347, 0.22, { sp: 3 });
  gear(b, up, [0, 1.25, 0], 0.9, BRASS2, 1.2, [90, 0, 0]);
  const head = b.g([0, 1.35, 0.1], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.4 });
  b.p('cyl', CREAM, [0, 0.15, 0], [0.55, 0.4, 0.55], null, { parent: head, gloss: true });
  b.p('cone', RED, [0, 0.5, 0], [0.5, 0.35, 0.5], null, { parent: head });
  glowEyes(b, head, { pos: [0, 0.18, 0.27], col: 0xffb347, s: 0.9, sep: 0.12 });
  puffs(b, up, [0.45, 1.6, -0.25], 0x8a8f98, 2, 1);
  b.p('cyl', DARK, [0.45, 1.35, -0.25], [0.2, 0.4, 0.2], null, { parent: up });
  [-1, 1].forEach((sd) => {
    const A = arm(b, up, [sd * 0.8, 0.95, 0], { sd, len: 1.1, th: 0.24, col: BRASS2, foreCol: TEAL, fistCol: BRASS, geo: 'cyl8', spread: 16, elbow: 25, fistK: 1.8, swing: 0.35,
      act: sd > 0 ? [{ ax: 'x', amp: -2.6, when: 'snipe' }] : [{ ax: 'z', amp: -0.8, when: 'summon' }] });
    if (sd > 0) {
      const tg = b.g([0, 0.1, 0.2], null, A.hand);
      b.a(tg, 'spin', { ax: 'z', sp: 6 });
      b.a(tg, 'act', { prop: 'scale', amp: 0.6, when: 'snipe' });
      b.p('gear6', 0xe8c060, [0, 0, 0], [0.45, 0.45, 0.8], null, { parent: tg, gloss: true });
    }
  });
};

// Mainspring Juggernaut: an armoured clockwork bull with a giant wind-up key; lunges and stamps.
M.mainspring = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  const bod = b.g([0, 1.0, 0], null, g);
  b.a(bod, 'stride', { ax: 'x', amp: 0.07, r: 2 });
  b.a(bod, 'act', { ax: 'x', amp: -0.35, when: 'stomp' });
  orb(b, RED, [0, 0, -0.1], [1.35, 1.1, 1.8], bod);
  for (let k = 0; k < 4; k++) b.p('box', STEEL, [0, 0.42 - Math.abs(k - 1.5) * 0.05, -0.7 + k * 0.42], [1.2 - Math.abs(k - 1.5) * 0.1, 0.18, 0.36], [0, 0, 0], { parent: bod, gloss: true });
  around(8, (a) => b.p('sphere', BRASS, [Math.cos(a) * 0.66, 0, Math.sin(a) * 0.85 - 0.1], 0.08, null, { parent: bod, shadow: false }));
  const key = b.g([0, 0.75, -0.35], [-90, 0, 0], bod);
  b.a(key, 'spin', { ax: 'z', sp: 1.6 });
  b.p('cyl8', BRASS2, [0, 0, -0.25], [0.12, 0.5, 0.12], [90, 0, 0], { parent: key });
  for (const sd of [-1, 1]) b.p('torus', BRASS, [sd * 0.38, 0, -0.62], [0.65, 0.65, 1.2], null, { parent: key, gloss: true });
  for (let k = 0; k < 4; k++) b.p('torus', 0xe8c060, [0, -0.05, -0.85 - k * 0.12], [0.5, 0.5, 0.8], [90, 0, 0], { parent: bod, shadow: false });
  const head = b.g([0, 0.15, 1.0], null, bod);
  b.a(head, 'stride', { ax: 'x', amp: 0.12, r: 2, ph: 1.4 });
  b.a(head, 'act', { ax: 'x', amp: 0.5, when: 'stomp' });
  b.p('box', STEEL, [0, 0, 0], [0.8, 0.65, 0.7], null, { parent: head, gloss: true });
  b.p('box', DARK, [0, -0.15, 0.38], [0.55, 0.3, 0.12], null, { parent: head });
  glowEyes(b, head, { pos: [0, 0.12, 0.36], col: 0xff4a3a, s: 1.1, sep: 0.2, tilt: 18 });
  for (const sd of [-1, 1]) {
    const hn = b.g([sd * 0.42, 0.25, 0.05], [0, 0, -sd * 70], head);
    b.p('cone', CREAM, [0, 0.35, 0], [0.18, 0.75, 0.18], [0, 0, sd * 20], { parent: hn, gloss: true });
    ring(b, BRASS, [0, 0.05, 0], 0.11, hn, { thin: true, th: 2.2 });
    puffs(b, head, [sd * 0.18, -0.15, 0.48], 0xd8d8e0, 1, 0.6);
  }
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.48, 0.85, sz * 0.62], { len: 0.85, th: 0.28, col: DARK, ph: i === 0 || i === 3 ? 0 : Math.PI, amp: 0.45, geo: 'cyl8', jointCol: BRASS, footGeo: 'box', footCol: STEEL }));
};

// ================================================================ FINAL BOSS
// Chronarch, the Clock Colossus: a towering grandfather-clock titan. Its face keeps time with
// moving hands, a pendulum swings in its belly, gears churn on its shoulders and a halo of
// chiming gears orbits behind it. Time-stop stomps spin its clock hands wildly.
M.chronarch = (b) => {
  const WOOD = 0x6e3f24, WOOD2 = 0x8f5a34, GLASS = 0x9fe8ff, BELL = 0xe8c060;
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) {
    const L = leg(b, g, [sd * 0.55, 1.2, 0], { len: 1.2, th: 0.38, col: DARK, ph: sd > 0 ? 0 : Math.PI, amp: 0.36, geo: 'cyl8', jointCol: BRASS, foot: false });
    b.p('box', BRASS2, [0, -0.55, 0.1], [0.65, 0.22, 0.95], null, { parent: L.knee, gloss: true });
    gear(b, L.knee, [sd * 0.22, 0, 0], 0.45, BRASS, 2 * sd, [0, 90, 0]);
  }
  const up = b.g([0, 1.2, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.a(up, 'act', { ax: 'x', amp: -0.2, when: 'stomp|curse' });
  b.a(up, 'hit', { ax: 'x', amp: -0.06 });
  // clock case torso
  const torso = b.g([0, 1.15, 0], null, up);
  b.a(torso, 'breathe', { amp: 0.025, sp: 1.2 });
  b.p('box', WOOD, [0, 0, 0], [1.5, 2.1, 1.0], null, { parent: torso, gloss: true });
  b.p('box', WOOD2, [0, 0, 0.02], [1.3, 1.95, 0.98], null, { parent: torso });
  for (const sd of [-1, 1]) b.p('cyl', BRASS, [sd * 0.72, 0, 0.45], [0.12, 2.0, 0.12], null, { parent: torso, gloss: true });
  b.p('box', BRASS2, [0, 1.08, 0], [1.65, 0.16, 1.1], null, { parent: torso });
  b.p('box', BRASS2, [0, -1.08, 0], [1.65, 0.16, 1.1], null, { parent: torso });
  // pendulum window
  b.p('box', 0x1a2430, [0, -0.45, 0.5], [0.8, 0.95, 0.04], null, { parent: torso });
  b.p('box', GLASS, [0, -0.45, 0.62], [0.72, 0.87, 0.02], null, { parent: torso, opacity: 0.25, glow: 1.1 });
  const pend = b.g([0, -0.05, 0.56], null, torso);
  b.a(pend, 'swing', { ax: 'z', amp: 0.45, sp: 2.2 });
  b.a(pend, 'p2', { amp: -1 });
  b.p('box', BRASS, [0, -0.35, 0], [0.04, 0.65, 0.02], null, { parent: pend, shadow: false });
  b.p('cyl', BELL, [0, -0.72, 0], [0.32, 0.05, 0.32], [90, 0, 0], { parent: pend, gloss: true, shadow: false });
  const pend2 = b.g([0, -0.05, 0.56], null, torso);
  b.a(pend2, 'swing', { ax: 'z', amp: 0.7, sp: 5 });
  b.a(pend2, 'p2', { amp: 1 });
  b.p('box', 0xff4a3a, [0, -0.35, 0], [0.04, 0.65, 0.02], null, { parent: pend2, glow: 2, shadow: false });
  b.p('cyl', 0xff7a5a, [0, -0.72, 0], [0.32, 0.05, 0.32], [90, 0, 0], { parent: pend2, glow: 2, shadow: false });
  // clock face with moving hands
  const face = b.g([0, 0.48, 0.52], null, torso);
  b.p('cyl', CREAM, [0, 0, 0], [0.95, 0.06, 0.95], [90, 0, 0], { parent: face, gloss: true });
  ring(b, BRASS, [0, 0, 0.02], 0.48, face, { rot: [0, 0, 0], thin: true, th: 2.2 });
  around(12, (a, i) => b.p('box', i % 3 ? DARK : RED, [Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.04], i % 3 ? [0.03, 0.06, 0.02] : [0.05, 0.1, 0.02], [0, 0, a * R2D + 90], { parent: face, shadow: false }));
  const hr = b.g([0, 0, 0.05], null, face);
  b.a(hr, 'spin', { ax: 'z', sp: -0.3 });
  b.a(hr, 'act', { ax: 'z', amp: -9, when: 'stomp|curse' });
  b.p('box', DARK, [0, 0.12, 0], [0.05, 0.26, 0.02], null, { parent: hr, shadow: false });
  const mn = b.g([0, 0, 0.06], null, face);
  b.a(mn, 'p2spin', { ax: 'z', sp: -1.2, r: 3 });
  b.p('box', RED, [0, 0.18, 0], [0.03, 0.38, 0.02], null, { parent: mn, glow: 1.2, shadow: false });
  core(b, face, [0, 0, 0.08], GLASS, 0.1, { sp: 3 });
  // shoulders: churning gear stacks
  for (const sd of [-1, 1]) {
    const sh = b.g([sd * 0.95, 0.85, 0], null, torso);
    gear(b, sh, [0, 0, 0], 0.95, BRASS, 1.3 * sd, [0, 90, 0]);
    gear(b, sh, [sd * 0.08, 0.35, 0.3], 0.55, BELL, -2.2 * sd, [0, 90, 0]);
    b.p('hemi', BRASS2, [0, 0.1, 0], [0.75, 0.45, 0.75], null, { parent: sh, gloss: true });
  }
  // arms with hourglass gauntlets
  [-1, 1].forEach((sd) => {
    const A = arm(b, torso, [sd * 1.0, 0.65, 0], { sd, len: 1.6, th: 0.32, col: DARK, foreCol: WOOD2, fistCol: BRASS, geo: 'cyl8', spread: 16, elbow: 22, fistK: 2,
      act: [{ ax: 'z', amp: sd * 2.0, when: 'stomp' }, { ax: 'x', amp: -1.4, when: 'summon|curse' }] });
    ring(b, BRASS, [0, -0.6, 0], 0.2, A.sw, { thin: true, th: 2.64 });
    const hg = b.g([0, -0.25, 0], null, A.el);
    b.a(hg, 'spin', { ax: 'y', sp: 1.5 * sd });
    for (const k of [-1, 1]) b.p('cone', GLASS, [0, k * 0.12, 0.22], [0.2, 0.22, 0.2], [k > 0 ? 180 : 0, 0, 0], { parent: hg, opacity: 0.6, glow: 1.1 });
    b.p('sphere', BELL, [0, -0.08, 0.22], 0.09, null, { parent: hg, glow: 1.6, shadow: false });
  });
  // head: lantern with chime crown
  const head = b.g([0, 1.55, 0.05], null, torso);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.3 });
  b.a(head, 'act', { ax: 'x', amp: -0.35, when: 'stomp|roar|summon|curse' });
  b.p('box', BRASS2, [0, -0.25, 0], [0.75, 0.12, 0.75], null, { parent: head });
  b.p('box', GLASS, [0, 0.1, 0], [0.62, 0.6, 0.62], null, { parent: head, opacity: 0.45, glow: 1.1 });
  around(4, (a) => b.p('box', BRASS, [Math.cos(a) * 0.32, 0.1, Math.sin(a) * 0.32], [0.06, 0.65, 0.06], null, { parent: head, gloss: true }), Math.PI / 4);
  const lamp = core(b, head, [0, 0.1, 0], 0x6ff0ff, 0.32, { sp: 2 });
  glowEyes(b, head, { pos: [0, 0.12, 0.33], col: 0x6ff0ff, s: 1.1, sep: 0.13 });
  b.p('pyr', WOOD, [0, 0.62, 0], [0.9, 0.45, 0.9], null, { parent: head, flat: true });
  const chimes = b.g([0, 0.9, 0], null, head);
  b.a(chimes, 'spin', { sp: 0.6 });
  around(5, (a) => {
    const bl = b.g([Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], null, chimes);
    b.a(bl, 'swing', { ax: 'z', amp: 0.25, sp: 3, ph: a });
    b.p('cone', BELL, [0, -0.12, 0], [0.22, 0.25, 0.22], null, { parent: bl, gloss: true });
    b.p('sphere', BELL, [0, -0.25, 0], 0.06, null, { parent: bl, shadow: false });
  });
  b.p('cyl8', BRASS, [0, 0.25, 0], [0.04, 0.5, 0.04], null, { parent: chimes });
  b.p('star4', BELL, [0, 0.55, 0], 0.3, null, { parent: chimes, glow: 1.6 });
  // gear halo behind (spins faster when enraged)
  const halo = b.g([0, 1.2, -0.75], [0, 0, 0], torso);
  b.a(halo, 'p2spin', { ax: 'z', sp: 0.4, r: 4 });
  ring(b, BRASS, [0, 0, 0], 1.7, halo, { rot: [0, 0, 0], thin: true, th: 2 });
  around(8, (a, i) => {
    const gg = b.g([Math.cos(a) * 1.7, Math.sin(a) * 1.7, 0], null, halo);
    b.a(gg, 'spin', { ax: 'z', sp: i % 2 ? 2 : -2 });
    b.p(i % 2 ? 'gear6' : 'gear', i % 2 ? BELL : BRASS, [0, 0, 0], [0.55, 0.55, 0.8], null, { parent: gg, gloss: true });
  });
  around(12, (a, i) => b.p('box', 0x6ff0ff, [Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0], [0.05, 0.18, 0.03], [0, 0, a * R2D + 90], { parent: halo, glow: 2, shadow: false }));
  // cape of brass plates
  const cape = b.g([0, 0.9, -0.55], null, torso);
  b.a(cape, 'stride', { ax: 'x', amp: 0.08, r: 1, ph: 1 });
  for (let k = -2; k <= 2; k++) {
    const st = b.g([k * 0.28, 0, 0], null, cape);
    b.a(st, 'swing', { ax: 'x', amp: 0.08, sp: 1.4, ph: k });
    for (let j = 0; j < 4; j++) b.p('box', j % 2 ? TEAL2 : TEAL, [0, -0.3 - j * 0.48, -j * 0.04], [0.26, 0.44, 0.05], [6, 0, 0], { parent: st });
  }
  // time motes
  orbiters(b, g, [0, 2.2, 0], 6, 2.1, (p, pos) => b.p('star4', 0x9ff6ff, pos, 0.16, null, { parent: p, glow: 2.4 }), { sp: -0.7, bob: 0.25, p2: 3 });
};
