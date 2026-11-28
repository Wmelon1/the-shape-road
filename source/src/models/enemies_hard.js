// HARD - Obsidian Legion: black volcanic glass, molten cracks, embers and smoke.
import { INK, GOLD, WHITE, TAU, R2D, rnd, around, orb, ring, beadEyes, glowEyes, leg, arm, wing, chain, puffs, orbiters, core, grip } from './enemy_kit.js';

export const M = {};
const OBS = 0x2a2433, OBS2 = 0x3d3550, OBS3 = 0x574c70, MAGMA = 0xff6a1a, EMBER = 0xffb347, LAVA = 0xff3a1a, ASH = 0x6a6470;

const flame = (b, parent, pos, s = 1, col = MAGMA, sp = 7) => {
  const f = b.g(pos, null, parent);
  b.a(f, 'pulse', { amp: 0.22, sp });
  b.a(f, 'swing', { ax: 'z', amp: 0.18, sp: sp * 0.7 });
  b.p('cone', col, [0, 0.2 * s, 0], [0.32 * s, 0.6 * s, 0.32 * s], null, { parent: f, glow: 2.2 });
  b.p('cone', EMBER, [0, 0.15 * s, 0.02], [0.18 * s, 0.38 * s, 0.18 * s], null, { parent: f, glow: 2.8, shadow: false });
  return f;
};
const cracks = (b, parent, pts, col = LAVA, glow = 2.4) => {
  for (const [x, y, z, rz, l] of pts) b.p('box', col, [x, y, z], [0.05, l ?? 0.35, 0.03], [0, 0, rz], { parent, glow, shadow: false });
};

// ---------------------------------------------------------------- Ember Imp
M.emberimp = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.32 });
  const bod = b.g([0, 0.7, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.2, r: 1 });
  b.a(bod, 'stride', { ax: 'x', amp: 0.15, r: 2, ph: 1 });
  orb(b, OBS2, [0, 0, 0], [0.62, 0.7, 0.58], bod);
  core(b, bod, [0, -0.05, 0.25], MAGMA, [0.25, 0.3, 0.1], { sp: 6 });
  const head = b.g([0, 0.48, 0.05], null, bod);
  b.a(head, 'fidget', { ax: 'z', amp: 0.3, r: 1.6, dur: 0.4 });
  orb(b, OBS2, [0, 0, 0], 0.5, head);
  glowEyes(b, head, { pos: [0, 0.02, 0.22], col: EMBER, s: 0.65, sep: 0.1, tilt: -20 });
  b.p('arc', EMBER, [0, -0.1, 0.23], [0.16, 0.1, 0.5], [0, 0, 180], { parent: head, glow: 2, shadow: false });
  for (const sd of [-1, 1]) b.p('cone', OBS3, [sd * 0.18, 0.26, 0], [0.1, 0.28, 0.1], [0, 0, -sd * 25], { parent: head });
  flame(b, head, [0, 0.22, -0.05], 0.9);
  for (const sd of [-1, 1]) wing(b, bod, [sd * 0.2, 0.15, -0.22], sd, { style: 'membrane', col: 0x6a2a2a, bone: OBS, size: 0.5, amp: 0.7, sp: 14, rot: [0, sd * 30, 0] });
  chain(b, bod, [0, -0.25, -0.25], { n: 4, step: [0, -0.04, -0.13], d: 0.1, col: OBS2, tipCol: MAGMA, tipGlow: 2.4, ax: 'y', amp: 0.6, sp: 8, geo: 'cone' });
  for (const sd of [-1, 1]) {
    const f = orb(b, OBS3, [sd * 0.18, 0.1, 0.05], [0.16, 0.14, 0.22], b.root);
    b.a(f, 'walkLift', { amp: 0.15, ph: sd > 0 ? 0 : Math.PI });
  }
};

// ---------------------------------------------------------------- Obsidian Knight
M.obsknight = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.22, 0.65, 0], { len: 0.65, th: 0.18, col: OBS2, ph: sd > 0 ? 0 : Math.PI, amp: 0.5, geo: 'cyl8', jointCol: OBS3, footGeo: 'box', footCol: OBS });
  const bod = b.g([0, 0.65, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.p('frustum4', OBS2, [0, 0.45, 0], [0.75, 0.85, 0.55], [180, 0, 0], { parent: bod, flat: true, gloss: true });
  cracks(b, bod, [[0.1, 0.45, 0.25, 20], [-0.12, 0.35, 0.24, -30, 0.25]]);
  for (const sd of [-1, 1]) b.p('hemi', OBS3, [sd * 0.38, 0.82, 0], [0.4, 0.3, 0.42], [0, 0, -sd * 25], { parent: bod, gloss: true });
  const head = b.g([0, 1.08, 0.02], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.25, sp: 0.5 });
  b.p('cyl8', OBS, [0, 0, 0], [0.4, 0.45, 0.42], null, { parent: head, flat: true });
  b.p('cone', OBS2, [0, 0.35, 0], [0.42, 0.3, 0.44], null, { parent: head, flat: true });
  b.p('box', 0x0e0a14, [0, 0.03, 0.21], [0.3, 0.06, 0.03], null, { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.03, 0.22], col: LAVA, s: 0.6, sep: 0.07 });
  const pl = b.g([0, 0.48, -0.05], null, head);
  b.a(pl, 'stride', { ax: 'x', amp: 0.3, r: 2 });
  b.p('leaf', MAGMA, [0, 0.12, -0.12], [0.16, 0.42, 1.2], [-40, 0, 0], { parent: pl, glow: 1.6 });
  const cape = b.g([0, 0.82, -0.25], null, bod);
  b.a(cape, 'stride', { ax: 'x', amp: 0.18, r: 1, ph: 1 });
  b.p('box', 0x6a1a1a, [0, -0.38, -0.05], [0.6, 0.8, 0.04], [8, 0, 0], { parent: cape });
  const S = arm(b, bod, [-0.42, 0.72, 0], { sd: -1, len: 0.6, th: 0.14, col: OBS2, fistCol: OBS, spread: 10, elbow: 60, swing: 0.2 });
  const ks = grip(b, S.hand, 60, 0.2);
  b.p('hex', OBS3, [0, 0, 0], [0.55, 0.08, 0.7], [90, 0, 0], { parent: ks, flat: true });
  core(b, ks, [0, 0, 0.05], LAVA, [0.14, 0.14, 0.03], { geo: 'oct' });
  const A = arm(b, bod, [0.42, 0.72, 0], { sd: 1, len: 0.6, th: 0.14, col: OBS2, fistCol: OBS, spread: 10, elbow: 40 });
  const sw = grip(b, A.hand, 40, 0.12);
  b.p('box', 0x2a1a20, [0, 0, 0], [0.05, 0.18, 0.05], null, { parent: sw });
  b.p('box', OBS3, [0, 0.08, 0], [0.22, 0.05, 0.06], null, { parent: sw });
  b.p('blade', 0x6a5a8a, [0, 0.55, 0], [0.4, 0.95, 1.4], null, { parent: sw, gloss: true });
  b.p('box', LAVA, [0, 0.5, 0.01], [0.025, 0.75, 0.03], null, { parent: sw, glow: 2.2, shadow: false });
};

// ---------------------------------------------------------------- Magma Crawler
M.magmacrawler = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  const bod = b.g([0, 0.6, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.08, r: 2 });
  b.p('dod', OBS, [0, 0.12, -0.15], [1.0, 0.65, 1.15], null, { parent: bod, flat: true });
  cracks(b, bod, [[0, 0.46, -0.15, 90, 0.7], [0.2, 0.4, -0.3, 30, 0.4], [-0.25, 0.4, 0.05, -40, 0.35]]);
  const pool = core(b, bod, [0, 0.42, -0.15], MAGMA, [0.35, 0.08, 0.35], { sp: 2 });
  b.p('dod', OBS2, [0, 0.05, 0.45], [0.55, 0.42, 0.5], null, { parent: bod, flat: true });
  glowEyes(b, bod, { pos: [0, 0.14, 0.7], col: EMBER, s: 0.5, count: 3, geo: 'sphere', size: [0.07, 0.07, 0.04], sep: 0.18 });
  for (const sd of [-1, 1]) b.p('cone', OBS3, [sd * 0.1, -0.1, 0.72], [0.06, 0.22, 0.06], [130, 0, sd * 15], { parent: bod, shadow: false });
  for (let i = 0; i < 6; i++) {
    const sd = i < 3 ? -1 : 1, k = i % 3;
    const lg = b.g([sd * 0.38, 0.05, 0.35 - k * 0.38], [0, sd * (k - 1) * 20, 0], bod);
    b.a(lg, 'walk', { ax: 'x', amp: 0.45, ph: (i + k) % 2 ? 0 : Math.PI });
    b.a(lg, 'walkLift', { amp: 0.08, ph: (i + k) % 2 ? 0 : Math.PI });
    b.p('cyl8', OBS2, [sd * 0.28, 0.15, 0], [0.08, 0.55, 0.08], [0, 0, sd * -60], { parent: lg });
    b.p('sphere', MAGMA, [sd * 0.52, 0.3, 0], 0.1, null, { parent: lg, glow: 2, shadow: false });
    b.p('cone', OBS2, [sd * 0.66, 0.0, 0], [0.1, 0.62, 0.1], [180, 0, -sd * 20], { parent: lg });
  }
  for (let i = 0; i < 2; i++) {
    const d = b.p('sphere', MAGMA, [(i - 0.5) * 0.3, 0.0, -0.4], 0.08, null, { parent: bod, glow: 2.5 });
    b.a(d, 'hop', { amp: -0.5, r: 1.2, dur: 0.9, ph: i * 0.6 });
  }
};

// ---------------------------------------------------------------- Shade Stalker (stealth)
M.shadestalker = (b) => {
  const SH = 0x2a2238;
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.18, 0.6, 0], { len: 0.6, th: 0.13, col: SH, ph: sd > 0 ? 0 : Math.PI, amp: 0.7, geo: 'cyl8', joint: false, footCol: SH });
  const bod = b.g([0, 0.6, 0], [22, 0, 0], g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.1, r: 1 });
  b.p('cone', SH, [0, 0.4, 0], [0.62, 1.0, 0.5], null, { parent: bod, opacity: 0.85 });
  const scarf = b.g([0, 0.75, -0.15], null, bod);
  b.a(scarf, 'swing', { ax: 'x', amp: 0.3, sp: 6 });
  for (let k = 0; k < 3; k++) b.p('box', 0x4a2a5a, [0, -0.1 - k * 0.04, -0.2 - k * 0.22], [0.12 - k * 0.02, 0.04, 0.24], [-10, 0, 0], { parent: scarf, shadow: false });
  const head = b.g([0, 0.95, 0.05], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.5, sp: 0.7 });
  b.p('cone', SH, [0, 0.12, -0.05], [0.5, 0.55, 0.5], null, { parent: head });
  b.p('sphere', 0x0e0a14, [0, 0, 0.1], [0.36, 0.3, 0.2], null, { parent: head });
  glowEyes(b, head, { pos: [0, 0.02, 0.2], col: 0xd56cff, s: 0.55, sep: 0.07, tilt: -15 });
  for (const sd of [-1, 1]) {
    const A = arm(b, bod, [sd * 0.3, 0.6, 0.05], { sd, len: 0.55, th: 0.1, col: SH, fistCol: SH, spread: 20, elbow: 70, swing: 0.3 });
    b.p('blade', 0x8a7aaa, [0, 0, 0.35], [0.28, 0.7, 1.2], [90, 0, 0], { parent: A.hand, gloss: true });
    b.p('box', 0xd56cff, [0, 0, 0.35], [0.02, 0.02, 0.5], null, { parent: A.hand, glow: 2, shadow: false });
  }
  puffs(b, g, [0, 0.15, -0.3], 0x3a3048, 2, 0.8);
};

// ---------------------------------------------------------------- Cinder Wyvernling (flying)
M.cinderwyrm = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.18, sp: 3 });
  const bod = b.g([0, 0, 0], null, g);
  b.a(bod, 'wobble', { amp: 0.07, sp: 2 });
  orb(b, OBS2, [0, 0, 0], [0.62, 0.55, 1.05], bod);
  b.p('box', MAGMA, [0, -0.2, 0.05], [0.3, 0.05, 0.6], null, { parent: bod, glow: 1.8, shadow: false });
  around(4, (a, i) => b.p('cone', OBS3, [0, 0.27, 0.3 - i * 0.22], [0.08, 0.2, 0.08], [-20, 0, 0], { parent: bod, shadow: false }));
  const neck = chain(b, bod, [0, 0.12, 0.45], { n: 3, step: [0, 0.08, 0.16], d: 0.26, col: OBS2, ax: 'y', amp: 0.2, sp: 2 });
  const head = b.g([0, 0.06, 0.12], null, neck.end);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.6 });
  b.p('dod', OBS2, [0, 0, 0], [0.38, 0.3, 0.5], null, { parent: head, flat: true });
  b.p('box', OBS, [0, -0.08, 0.22], [0.22, 0.1, 0.25], null, { parent: head });
  core(b, head, [0, -0.06, 0.33], EMBER, [0.12, 0.06, 0.06], { sp: 8 });
  glowEyes(b, head, { pos: [0, 0.08, 0.18], col: EMBER, s: 0.5, sep: 0.12, tilt: 20 });
  for (const sd of [-1, 1]) b.p('cone', OBS3, [sd * 0.12, 0.16, -0.12], [0.06, 0.3, 0.06], [-60, 0, sd * 15], { parent: head, shadow: false });
  for (const sd of [-1, 1]) wing(b, bod, [sd * 0.25, 0.15, 0.05], sd, { style: 'membrane', col: 0x7a2a22, bone: OBS, size: 1.3, amp: 0.65, sp: 7 });
  chain(b, bod, [0, 0, -0.5], { n: 5, step: [0, 0.02, -0.2], d: 0.2, taper: 0.78, col: OBS2, tipCol: MAGMA, tipGlow: 2.4, ax: 'y', amp: 0.3, sp: 3 });
  for (const sd of [-1, 1]) {
    const lg = b.g([sd * 0.2, -0.25, 0.1], null, bod);
    b.a(lg, 'swing', { ax: 'x', amp: 0.15, sp: 2 });
    b.p('cyl8', OBS3, [0, -0.15, 0], [0.07, 0.3, 0.07], null, { parent: lg, shadow: false });
  }
};

// ---------------------------------------------------------------- Splinter Shard / Shard Mite
const shardCluster = (b, parent, s, n) => {
  const c = b.g([0, 0, 0], null, parent);
  around(n, (a, i) => {
    const sh = b.g([Math.cos(a) * 0.32 * s, (i % 2) * 0.15 * s, Math.sin(a) * 0.32 * s], [Math.sin(a) * 30, 0, -Math.cos(a) * 30], c);
    b.a(sh, 'float', { amp: 0.05 * s, sp: 2 + i * 0.3 });
    b.p('oct', i % 2 ? 0x8a5ad8 : 0xb98cff, [0, 0.2 * s, 0], [0.32 * s, 0.85 * s, 0.32 * s], null, { parent: sh, flat: true, emissive: 0x5a2ad8, ei: 0.35 });
  });
  return c;
};
M.splinter = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.14 });
  const bod = b.g([0, 0.85, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.08, r: 1 });
  b.p('dod', OBS, [0, 0, 0], [0.85, 0.75, 0.8], null, { parent: bod, flat: true });
  const cl = shardCluster(b, bod, 1.25, 6);
  b.a(cl, 'spin', { sp: 0.6 });
  core(b, bod, [0, 0.05, 0.35], 0xd56cff, 0.3, { sp: 4 });
  glowEyes(b, bod, { pos: [0, 0.2, 0.38], col: 0xd56cff, s: 0.7, sep: 0.12 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.25, 0.55, 0], { len: 0.55, th: 0.2, col: OBS2, ph: sd > 0 ? 0 : Math.PI, amp: 0.55, geo: 'oct', flat: true, joint: false, footGeo: 'box', footCol: OBS });
};
M.shardmite = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.2 });
  const bod = b.g([0, 0.4, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.2, r: 2 });
  b.p('oct', 0xb98cff, [0, 0.1, 0], [0.55, 0.75, 0.55], null, { parent: bod, flat: true, emissive: 0x5a2ad8, ei: 0.4 });
  glowEyes(b, bod, { pos: [0, 0.15, 0.2], col: 0xffffff, s: 0.45, sep: 0.08, blink: false });
  for (const sd of [-1, 1]) for (const z of [-0.12, 0.12]) {
    const l = b.g([sd * 0.18, 0.05, z], null, bod);
    b.a(l, 'walk', { ax: 'x', amp: 0.9, ph: (sd > 0) === z > 0 ? 0 : Math.PI });
    b.p('cone', 0x8a5ad8, [sd * 0.12, -0.12, 0], [0.06, 0.32, 0.06], [180, 0, sd * 30], { parent: l, flat: true, shadow: false });
  }
};

// ---------------------------------------------------------------- Basalt Behemoth
M.basalt = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.42, 0.75, 0], { len: 0.75, th: 0.42, col: OBS2, ph: sd > 0 ? 0 : Math.PI, amp: 0.38, geo: 'hex', flat: true, joint: false, footGeo: 'box', footCol: OBS });
  const up = b.g([0, 0.75, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.a(up, 'breathe', { amp: 0.03, sp: 1.5 });
  const cols = [[0, 0, 0, 1.3, 0.8], [-0.42, 0, 0.1, 1.05, 0.55], [0.42, 0, -0.05, 1.15, 0.6], [0, 0, -0.42, 0.95, 0.6], [-0.2, 0, 0.42, 0.85, 0.5], [0.25, 0, 0.38, 0.75, 0.45]];
  cols.forEach(([x, y, z, h, w], i) => {
    b.p('hex', i % 2 ? OBS : OBS2, [x, 0.5 + h / 2 - 0.3, z], [w, h, w], null, { parent: up, flat: true });
    b.p('hex', OBS3, [x, 0.5 + h - 0.28, z], [w * 0.9, 0.05, w * 0.9], null, { parent: up, flat: true, shadow: false });
  });
  cracks(b, up, [[0.25, 0.6, 0.55, 15, 0.6], [-0.3, 0.75, 0.48, -25, 0.5], [0.05, 0.9, 0.62, 5, 0.4], [0.6, 0.8, 0.1, 40, 0.45]]);
  core(b, up, [0, 0.95, 0.5], MAGMA, [0.3, 0.3, 0.1], { sp: 1.6 });
  const head = b.g([0, 1.75, 0.35], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.2, sp: 0.35 });
  b.p('dod', OBS2, [0, 0, 0], [0.55, 0.42, 0.5], null, { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.02, 0.24], col: EMBER, s: 0.7, sep: 0.1 });
  puffs(b, up, [0, 2.0, -0.2], 0x5a5464, 3, 1.1);
  for (const sd of [-1, 1]) arm(b, up, [sd * 0.85, 1.25, 0], { sd, len: 1.05, th: 0.36, col: OBS2, fistCol: OBS, geo: 'hex', flat: true, spread: 14, elbow: 20, fistK: 1.9, swing: 0.35 });
};

// ---------------------------------------------------------------- Pyre Priest
M.pyrepriest = (b) => {
  const ROBE = 0x5a1a2a, ROBE2 = 0x7a2a3a;
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.05 });
  const bod = b.g([0, 0, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.p('cone', ROBE, [0, 0.7, 0], [0.95, 1.4, 0.9], null, { parent: bod });
  b.p('cone', ROBE2, [0, 0.62, 0.05], [0.7, 1.2, 0.7], null, { parent: bod, shadow: false });
  b.p('box', GOLD, [0, 0.6, 0.3], [0.1, 0.9, 0.03], [-10, 0, 0], { parent: bod, shadow: false });
  ring(b, GOLD, [0, 0.95, 0], 0.26, bod, { thin: true, th: 2.2 });
  const head = b.g([0, 1.55, 0], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.4 });
  b.p('cone', ROBE, [0, 0.12, -0.03], [0.55, 0.65, 0.55], null, { parent: head });
  b.p('sphere', 0xe8d8c0, [0, 0, 0.12], [0.34, 0.38, 0.12], null, { parent: head, gloss: true });
  glowEyes(b, head, { pos: [0, 0.05, 0.19], col: MAGMA, s: 0.55, sep: 0.07, geo: 'sphere', size: [0.07, 0.04, 0.03] });
  b.p('box', LAVA, [0, -0.08, 0.19], [0.03, 0.12, 0.02], null, { parent: head, glow: 2, shadow: false });
  const S = arm(b, bod, [0.32, 1.2, 0.05], { sd: 1, len: 0.62, th: 0.13, col: ROBE2, fistCol: 0xe8d8c0, spread: 15, elbow: 50, swing: 0.15, act: [{ ax: 'x', amp: -1.0, when: 'heal|shield' }] });
  const ps = grip(b, S.hand, 50, 0.2);
  b.p('cyl8', OBS, [0, 0.45, 0], [0.06, 1.7, 0.06], null, { parent: ps });
  const st = b.g([0, 1.35, 0], null, ps);
  b.a(st, 'spin', { sp: 2 });
  ring(b, GOLD, [0, 0, 0], 0.16, st, { thin: true, th: 2.2 });
  core(b, st, [0, 0, 0], MAGMA, 0.2, { sp: 4 });
  arm(b, bod, [-0.32, 1.2, 0.05], { sd: -1, len: 0.62, th: 0.13, col: ROBE2, fistCol: 0xe8d8c0, spread: 25, elbow: 70, swing: 0.15, act: [{ ax: 'x', amp: -1.2, when: 'heal|shield' }] });
  orbiters(b, bod, [0, 1.2, 0], 3, 0.75, (p, pos) => flame(b, p, pos, 0.5), { sp: 1.6 });
};

// ---------------------------------------------------------------- Flame Herald
M.flameherald = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.2, 0.62, 0], { len: 0.62, th: 0.16, col: OBS2, ph: sd > 0 ? 0 : Math.PI, amp: 0.55, geo: 'cyl8', jointCol: GOLD, footGeo: 'box', footCol: OBS });
  const bod = b.g([0, 0.62, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.07, r: 1 });
  b.p('cyl8', OBS2, [0, 0.42, 0], [0.62, 0.8, 0.5], null, { parent: bod, flat: true });
  b.p('box', 0xc8282a, [0, 0.4, 0.26], [0.42, 0.7, 0.03], null, { parent: bod, shadow: false });
  b.p('star', GOLD, [0, 0.45, 0.28], 0.22, null, { parent: bod, glow: 1.3, shadow: false });
  const head = b.g([0, 1.05, 0], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.5 });
  b.p('dod', OBS2, [0, 0, 0], 0.45, null, { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.02, 0.2], col: EMBER, s: 0.6, sep: 0.08 });
  flame(b, head, [0, 0.2, 0], 0.9);
  // war horn raised to the mouth periodically
  const H = arm(b, bod, [0.35, 0.72, 0.05], { sd: 1, len: 0.55, th: 0.12, col: OBS2, fistCol: OBS, spread: 10, elbow: 100, swing: 0.15 });
  b.a(H.sh, 'fidget', { ax: 'x', amp: -0.7, r: 3, dur: 1.2 });
  b.p('cone', GOLD, [0, 0.12, 0.2], [0.2, 0.55, 0.2], [-110, 0, 0], { parent: H.hand, gloss: true });
  ring(b, GOLD, [0, 0.2, 0.45], 0.1, H.hand, { rot: [-20, 0, 0], thin: true, th: 2.2 });
  // banner
  const B = arm(b, bod, [-0.35, 0.72, 0.05], { sd: -1, len: 0.55, th: 0.12, col: OBS2, fistCol: OBS, spread: 10, elbow: 50, swing: 0.15 });
  const bp = grip(b, B.hand, 50, 0.22);
  b.p('cyl8', OBS, [0, 0.8, 0], [0.05, 2.0, 0.05], null, { parent: bp });
  const fl = b.g([0, 1.6, 0], null, bp);
  b.a(fl, 'swing', { ax: 'y', amp: 0.4, sp: 3 });
  b.p('box', 0xc8282a, [0, -0.2, -0.32], [0.03, 0.5, 0.6], null, { parent: fl });
  flame(b, bp, [0, 1.85, 0], 0.6);
  const aura = b.p('ring', 0xff8a3a, [0, 0.06, 0], 2.0, null, { glow: 1.3, shadow: false });
  b.a(aura, 'pulse', { amp: 0.15, sp: 3 });
};

// ---------------------------------------------------------------- Warlock Prism (flying, shielded)
M.warlock = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.15, sp: 1.8 });
  const pr = b.g([0, 0, 0], null, g);
  b.a(pr, 'spin', { sp: 0.9 });
  b.p('oct', OBS2, [0, 0, 0], [0.75, 1.3, 0.75], null, { parent: pr, flat: true, gloss: true });
  b.p('oct', 0xd56cff, [0, 0, 0], [0.4, 0.75, 0.4], null, { parent: pr, glow: 2.2, opacity: 0.7 });
  const eye = b.g([0, 0.05, 0], null, g);
  b.a(eye, 'glance', { ax: 'y', amp: 0.6, sp: 0.6 });
  b.p('sphere', 0x0e0a14, [0, 0, 0.32], [0.22, 0.14, 0.08], null, { parent: eye, shadow: false });
  core(b, eye, [0, 0, 0.36], 0xff6bd5, [0.1, 0.08, 0.04], { sp: 3 });
  const plates = b.g([0, 0, 0], null, g);
  b.a(plates, 'spin', { sp: -1.4 });
  around(6, (a) => {
    const p = b.g([Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95], [0, -a * R2D + 90, 0], plates);
    b.a(p, 'float', { amp: 0.08, sp: 2 });
    b.p('hex', 0x9fe8ff, [0, 0, 0], [0.45, 0.06, 0.55], [90, 0, 0], { parent: p, glow: 1.4, opacity: 0.55 });
    b.p('box', OBS3, [0, 0, 0.03], [0.06, 0.4, 0.04], null, { parent: p, shadow: false });
  });
  for (const k of [-1, 1]) {
    const r = ring(b, 0xd56cff, [0, k * 0.55, 0], 0.32, g, { thin: true, glow: 2, th: 2 });
    b.a(r, 'spin', { ax: 'z', sp: 2 * k });
  }
};

// ---------------------------------------------------------------- Molten Ram (charger)
M.moltenram = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  const bod = b.g([0, 0.85, 0], null, g);
  b.a(bod, 'stride', { ax: 'x', amp: 0.07, r: 2 });
  b.a(bod, 'act', { ax: 'x', amp: 0.25, when: 'charge' });
  orb(b, OBS2, [0, 0, -0.05], [0.95, 0.85, 1.45], bod);
  around(8, (a, i) => b.p('ico', i % 2 ? MAGMA : EMBER, [Math.cos(a) * 0.35, 0.35 + (i % 2) * 0.08, Math.sin(a) * 0.45 + 0.25], 0.32, null, { parent: bod, glow: 1.8, shadow: false }));
  cracks(b, bod, [[0.3, 0, 0.4, 20, 0.4], [-0.35, -0.05, 0.1, -30, 0.45], [0.38, -0.1, -0.35, 60, 0.4]]);
  const head = b.g([0, 0.15, 0.78], null, bod);
  b.a(head, 'stride', { ax: 'x', amp: 0.12, r: 2, ph: 1.2 });
  b.a(head, 'act', { ax: 'x', amp: 0.45, when: 'charge' });
  b.p('dod', OBS, [0, 0, 0], [0.5, 0.45, 0.6], null, { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.08, 0.22], col: EMBER, s: 0.6, sep: 0.14, tilt: 20 });
  for (const sd of [-1, 1]) {
    const hn = b.g([sd * 0.25, 0.15, -0.05], null, head);
    b.p('torus', OBS3, [sd * 0.12, -0.05, 0.05], [0.42, 0.42, 1.6], [0, 90, 0], { parent: hn, gloss: true });
    b.p('cone', OBS3, [sd * 0.1, -0.24, 0.22], [0.1, 0.25, 0.1], [60, 0, 0], { parent: hn, shadow: false });
    puffs(b, head, [sd * 0.1, -0.1, 0.36], 0x5a5464, 1, 0.5);
  }
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.32, 0.65, sz * 0.48], { len: 0.65, th: 0.18, col: OBS2, ph: i === 0 || i === 3 ? 0 : Math.PI, amp: 0.6, geo: 'cyl8', jointCol: MAGMA, footGeo: 'box', footCol: OBS }));
  chain(b, bod, [0, 0.1, -0.75], { n: 3, step: [0, -0.1, -0.12], d: 0.14, col: OBS2, tipCol: MAGMA, tipGlow: 2, ax: 'y', amp: 0.4, sp: 4 });
};

// ---------------------------------------------------------------- Ash Wraith (flying, stealth)
M.ashwraith = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.2, sp: 1.6 });
  b.a(g, 'wobble', { amp: 0.08, sp: 1.2 });
  b.p('cone', 0x4a4452, [0, -0.1, 0], [0.9, 1.2, 0.8], [180, 0, 0], { parent: g, opacity: 0.75 });
  for (let k = 0; k < 5; k++) {
    const rb = b.g([Math.cos(k * 1.26) * 0.3, -0.55, Math.sin(k * 1.26) * 0.25], null, g);
    b.a(rb, 'swing', { ax: k % 2 ? 'x' : 'z', amp: 0.35, sp: 3, ph: k });
    b.p('box', k % 2 ? ASH : 0x3a3446, [0, -0.3, 0], [0.12, 0.6, 0.03], null, { parent: rb, opacity: 0.75, shadow: false });
  }
  const head = b.g([0, 0.6, 0.05], null, g);
  b.a(head, 'glance', { ax: 'y', amp: 0.4, sp: 0.5 });
  b.p('cone', 0x3a3446, [0, 0.12, -0.05], [0.58, 0.62, 0.58], null, { parent: head, opacity: 0.85 });
  b.p('sphere', 0xe8e0d0, [0, 0, 0.12], [0.36, 0.4, 0.2], null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) b.p('sphere', 0x0e0a14, [sd * 0.08, 0.04, 0.2], [0.1, 0.12, 0.05], null, { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.04, 0.23], col: EMBER, s: 0.4, sep: 0.2, geo: 'sphere', size: [0.05, 0.05, 0.03] });
  for (const sd of [-1, 1]) {
    const hd = b.g([sd * 0.45, 0.15, 0.25], null, g);
    b.a(hd, 'float', { amp: 0.1, sp: 2, ph: sd });
    for (let k = 0; k < 3; k++) b.p('cone', 0xe8e0d0, [(k - 1) * 0.06, 0, 0.12], [0.04, 0.22, 0.04], [80, 0, 0], { parent: hd, shadow: false });
  }
  orbiters(b, g, [0, 0, 0], 4, 0.7, (p, pos) => b.p('sphere', EMBER, pos, 0.07, null, { parent: p, glow: 2.6 }), { sp: 2 });
};

// ================================================================ MINIBOSSES
// Ironclad Warlord: a fortress of obsidian plate with a tower shield and a war banner on its back.
M.ironclad = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.4, 0.95, 0], { len: 0.95, th: 0.32, col: OBS2, ph: sd > 0 ? 0 : Math.PI, amp: 0.38, geo: 'cyl8', jointCol: GOLD, footGeo: 'box', footCol: OBS });
  const up = b.g([0, 0.95, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.a(up, 'act', { ax: 'x', amp: -0.2, when: 'roar' });
  b.p('frustum4', OBS2, [0, 0.65, 0], [1.4, 1.3, 0.95], [180, 0, 0], { parent: up, flat: true, gloss: true });
  b.p('box', GOLD, [0, 0.7, 0.42], [0.12, 0.9, 0.04], null, { parent: up, shadow: false });
  cracks(b, up, [[0.3, 0.6, 0.44, 25, 0.5], [-0.35, 0.8, 0.43, -20, 0.4]]);
  for (const sd of [-1, 1]) {
    b.p('hemi', OBS3, [sd * 0.75, 1.25, 0], [0.75, 0.5, 0.75], [0, 0, -sd * 25], { parent: up, gloss: true });
    around(3, (a) => b.p('cone', GOLD, [sd * 0.75 + Math.cos(a) * 0.2, 1.5, Math.sin(a) * 0.2], [0.08, 0.3, 0.08], null, { parent: up, shadow: false }));
  }
  const head = b.g([0, 1.55, 0.05], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.35 });
  b.a(head, 'act', { ax: 'x', amp: -0.5, when: 'roar' });
  b.p('cyl8', OBS, [0, 0, 0], [0.62, 0.6, 0.62], null, { parent: head, flat: true });
  b.p('box', 0x0e0a14, [0, 0.04, 0.31], [0.45, 0.08, 0.04], null, { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.04, 0.33], col: LAVA, s: 0.9, sep: 0.1 });
  for (const sd of [-1, 1]) b.p('cone', OBS3, [sd * 0.35, 0.3, 0], [0.14, 0.55, 0.14], [0, 0, -sd * 40], { parent: head, gloss: true });
  b.p('cone', GOLD, [0, 0.45, 0], [0.3, 0.3, 0.3], null, { parent: head, gloss: true });
  // tower shield (raises for shieldUp)
  const S = arm(b, up, [-0.82, 1.05, 0.1], { sd: -1, len: 0.9, th: 0.24, col: OBS2, fistCol: OBS, spread: 10, elbow: 70, swing: 0.15, act: [{ ax: 'x', amp: -0.6, when: 'shield' }] });
  const sh = grip(b, S.hand, 70, 0.4);
  b.p('box', OBS2, [0, 0, 0], [0.95, 1.55, 0.12], null, { parent: sh, flat: true, gloss: true });
  b.p('box', GOLD, [0, 0, 0.07], [0.8, 0.08, 0.03], null, { parent: sh, shadow: false });
  b.p('box', GOLD, [0, 0, 0.07], [0.08, 1.4, 0.03], null, { parent: sh, shadow: false });
  const sg = core(b, sh, [0, 0, 0.1], 0x9fe8ff, [0.5, 0.75, 0.02], { geo: 'box', glow: 1.4 });
  b.a(sg, 'act', { prop: 'scale', amp: 1.0, when: 'shield' });
  // war axe
  const A = arm(b, up, [0.82, 1.05, 0], { sd: 1, len: 0.95, th: 0.24, col: OBS2, fistCol: OBS, spread: 14, elbow: 35, act: [{ ax: 'x', amp: -1.6, when: 'roar' }] });
  const ax = grip(b, A.hand, 35, 0.3);
  b.p('cyl8', 0x2a1a20, [0, 0.4, 0], [0.07, 1.5, 0.07], null, { parent: ax });
  b.p('blade', OBS3, [0.25, 1.05, 0], [0.7, 0.65, 2], [0, 0, 90], { parent: ax, gloss: true });
  b.p('box', LAVA, [0.45, 1.05, 0], [0.03, 0.5, 0.06], null, { parent: ax, glow: 2.2, shadow: false });
  // banner on the back
  const ban = b.g([0, 1.4, -0.5], null, up);
  b.p('cyl8', OBS, [0, 0.7, 0], [0.06, 1.8, 0.06], null, { parent: ban });
  const fl = b.g([0, 1.4, 0], null, ban);
  b.a(fl, 'swing', { ax: 'y', amp: 0.35, sp: 2.4 });
  b.p('box', 0xc8282a, [0.4, -0.25, 0], [0.75, 0.65, 0.03], null, { parent: fl });
  b.p('star', GOLD, [0.4, -0.25, 0.03], 0.26, null, { parent: fl, glow: 1.3, shadow: false });
  flame(b, ban, [0, 1.65, 0], 0.7);
};

// Infernal Hydra: a molten body with three serpentine heads that rear and breathe fire.
M.hydra = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  const bod = b.g([0, 1.0, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.06, r: 1 });
  b.a(bod, 'breathe', { amp: 0.04, sp: 1.6 });
  orb(b, OBS2, [0, 0, -0.15], [1.6, 1.15, 1.9], bod);
  around(6, (a, i) => b.p('cone', OBS3, [0, 0.55, 0.45 - i * 0.28], [0.14, 0.38, 0.14], [-25, 0, 0], { parent: bod, gloss: true }), 0);
  cracks(b, bod, [[0.5, 0.1, 0.4, 30, 0.6], [-0.55, 0, 0.2, -30, 0.5], [0.6, -0.1, -0.5, 70, 0.5], [-0.4, 0.3, -0.6, -60, 0.5]]);
  core(b, bod, [0, -0.2, 0.75], MAGMA, [0.55, 0.35, 0.15], { sp: 2 });
  const heads = [[-0.5, -0.7], [0, 0], [0.5, 0.7]];
  heads.forEach(([x, yaw], i) => {
    const nk = b.g([x, 0.35, 0.65], [0, yaw * R2D * 0.6, 0], bod);
    b.a(nk, 'act', { ax: 'x', amp: -0.9, when: 'stomp|summon' });
    b.a(nk, 'swing', { ax: 'z', amp: 0.15, sp: 1.4, ph: i * 2 });
    const c = chain(b, nk, [0, 0, 0], { n: 6, step: [0, 0.26, 0.1], d: 0.36, taper: 0.9, col: OBS2, col2: OBS, ax: 'x', amp: 0.18, sp: 1.6, ph: i * 1.7 });
    const hd = b.g([0, 0.2, 0.15], null, c.end);
    b.a(hd, 'glance', { ax: 'y', amp: 0.4, sp: 0.5 });
    b.p('dod', OBS2, [0, 0, 0.1], [0.5, 0.42, 0.65], null, { parent: hd, flat: true });
    const jaw = b.g([0, -0.12, 0.05], null, hd);
    b.a(jaw, 'act', { ax: 'x', amp: 0.6, when: 'stomp|summon' });
    b.a(jaw, 'fidget', { ax: 'x', amp: 0.35, r: rnd(2.5, 4), dur: 0.5 });
    b.p('box', OBS, [0, -0.04, 0.2], [0.36, 0.1, 0.45], null, { parent: jaw });
    core(b, jaw, [0, 0.04, 0.32], EMBER, [0.2, 0.06, 0.2], { sp: 6 });
    glowEyes(b, hd, { pos: [0, 0.12, 0.32], col: EMBER, s: 0.6, sep: 0.16, tilt: 20 });
    for (const sd of [-1, 1]) b.p('cone', OBS3, [sd * 0.16, 0.22, -0.1], [0.08, 0.4, 0.08], [-55, 0, sd * 12], { parent: hd, gloss: true });
    flame(b, hd, [0, 0.25, -0.15], 0.6);
  });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.6, 0.85, sz * 0.6 - 0.15], { len: 0.85, th: 0.3, col: OBS2, ph: i === 0 || i === 3 ? 0 : Math.PI, amp: 0.4, geo: 'cyl8', jointCol: MAGMA, footGeo: 'box', footCol: OBS, claws: OBS3 }));
  chain(b, bod, [0, 0.05, -1.05], { n: 5, step: [0, -0.05, -0.28], d: 0.4, taper: 0.8, col: OBS2, tipCol: MAGMA, tipGlow: 2.2, ax: 'y', amp: 0.3, sp: 1.8 });
};

// ================================================================ FINAL BOSS
// Vulkaros, the Molten Sovereign: a titan of black glass split by rivers of magma, crowned in
// fire, draped in a mantle of dripping lava with obsidian shards orbiting it. Slams both fists,
// seals its armour to harden, and roars meteors down. Phase 2 tears its armour open.
M.vulkaros = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) {
    const L = leg(b, g, [sd * 0.58, 1.2, 0], { len: 1.2, th: 0.48, col: OBS2, ph: sd > 0 ? 0 : Math.PI, amp: 0.34, geo: 'cyl8', jointCol: MAGMA, foot: false });
    b.p('dod', OBS, [0, -0.55, 0.15], [0.85, 0.4, 1.05], null, { parent: L.knee, flat: true });
    cracks(b, L.hip, [[0.2, -0.3, 0.2, 20, 0.4]]);
    around(3, (a) => b.p('cone', OBS3, [Math.cos(a) * 0.18 - 0.0, -0.62, 0.6], [0.12, 0.32, 0.12], [90, 0, 0], { parent: L.knee, shadow: false }));
  }
  const up = b.g([0, 1.2, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.a(up, 'act', { ax: 'x', amp: -0.28, when: 'stomp|roar' });
  b.a(up, 'hit', { ax: 'x', amp: -0.06 });
  b.p('dod', OBS, [0, 0.15, 0], [1.3, 0.65, 1.0], null, { parent: up, flat: true });
  const torso = b.g([0, 1.15, 0], [6, 0, 0], up);
  b.a(torso, 'breathe', { amp: 0.035, sp: 1.3 });
  b.p('frustum4', OBS2, [0, 0, 0], [1.9, 1.6, 1.25], [180, 0, 0], { parent: torso, flat: true, gloss: true });
  // molten core visible through the chest
  const heart = core(b, torso, [0, 0.05, 0.5], MAGMA, [0.7, 0.75, 0.3], { sp: 1.4, glow: 2.8 });
  b.a(heart, 'act', { prop: 'scale', amp: 0.4, when: 'roar|stomp' });
  core(b, torso, [0, 0.05, 0.62], 0xffe066, [0.32, 0.36, 0.1], { sp: 2.2, glow: 3.2 });
  // armour plates that slam shut to harden
  for (const sd of [-1, 1]) {
    const pl = b.g([sd * 0.42, 0.05, 0.62], null, torso);
    b.a(pl, 'act', { prop: 'pos', ax: 'x', amp: -sd * 0.3, when: 'shield' });
    b.a(pl, 'p2', { amp: -1 });
    b.p('box', OBS3, [0, 0, 0], [0.42, 1.2, 0.1], [0, sd * 12, 0], { parent: pl, flat: true, gloss: true });
    b.p('box', GOLD, [sd * 0.18, 0, 0.06], [0.04, 1.1, 0.03], null, { parent: pl, shadow: false });
  }
  cracks(b, torso, [[0.7, 0.3, 0.45, 30, 0.6], [-0.75, 0.2, 0.42, -35, 0.6], [0.55, -0.5, 0.4, -60, 0.5], [-0.5, -0.45, 0.4, 55, 0.5], [0, -0.7, 0.45, 90, 0.7]]);
  const rage = b.g([0, 0, 0], null, torso);
  b.a(rage, 'p2', { amp: 1 });
  cracks(b, rage, [[0.3, 0.6, 0.5, 10, 0.8], [-0.3, 0.6, 0.5, -10, 0.8], [0.8, -0.1, 0.3, 80, 0.7], [-0.8, -0.1, 0.3, -80, 0.7], [0, 0.5, 0.55, 0, 0.5]], 0xffe066, 3);
  // shoulders: volcanic pauldrons venting fire
  for (const sd of [-1, 1]) {
    const sh = b.g([sd * 1.1, 0.75, 0], null, torso);
    b.a(sh, 'float', { amp: 0.04, sp: 1.2 });
    b.p('cone', OBS2, [0, 0.1, 0], [0.95, 0.7, 0.95], null, { parent: sh, flat: true, gloss: true });
    b.p('cyl', LAVA, [0, 0.42, 0], [0.4, 0.05, 0.4], null, { parent: sh, glow: 2.4, shadow: false });
    flame(b, sh, [0, 0.45, 0], 1.3, MAGMA, 6);
    around(4, (a) => b.p('cone', OBS3, [Math.cos(a) * 0.4, -0.05, Math.sin(a) * 0.4], [0.12, 0.45, 0.12], [Math.sin(a) * 70, 0, -Math.cos(a) * 70], { parent: sh, gloss: true }));
  }
  // magma fists
  [-1, 1].forEach((sd) => {
    const A = arm(b, torso, [sd * 1.2, 0.35, 0], { sd, len: 1.7, th: 0.42, col: OBS2, foreCol: OBS, fistCol: OBS, geo: 'cyl8', spread: 14, elbow: 22, flat: true, fistK: 2,
      act: [{ ax: 'z', amp: sd * 2.3, when: 'stomp|roar' }, { ax: 'x', amp: -0.9, when: 'shield' }] });
    cracks(b, A.sw, [[0.12, -0.3, 0.18, 20, 0.5]]);
    core(b, A.hand, [0, 0, 0], MAGMA, 0.55, { sp: 3, glow: 2 });
    around(4, (a) => b.p('cone', OBS3, [Math.cos(a) * 0.4, Math.sin(a) * 0.4, 0.1], [0.11, 0.35, 0.11], [0, 0, a * R2D - 90], { parent: A.hand, gloss: true }));
  });
  // head: horned helm with a crown of fire
  const head = b.g([0, 1.25, 0.15], null, torso);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.3 });
  b.a(head, 'act', { ax: 'x', amp: -0.5, when: 'stomp|roar' });
  b.p('dod', OBS2, [0, 0, 0], [0.9, 0.8, 0.85], null, { parent: head, flat: true });
  b.p('box', OBS, [0, 0.12, 0.38], [0.75, 0.16, 0.14], [-10, 0, 0], { parent: head });
  const mouth = b.g([0, -0.25, 0.32], null, head);
  b.a(mouth, 'act', { prop: 'scale', amp: 1.2, when: 'roar|stomp' });
  core(b, mouth, [0, 0, 0.03], EMBER, [0.35, 0.08, 0.05], { geo: 'box', sp: 4 });
  glowEyes(b, head, { pos: [0, 0.02, 0.42], col: 0xffe066, s: 1.4, sep: 0.12, tilt: 18 });
  for (const sd of [-1, 1]) {
    const hn = b.g([sd * 0.42, 0.25, -0.1], [0, 0, -sd * 30], head);
    b.p('cone', OBS3, [0, 0.42, 0], [0.24, 0.95, 0.24], [0, 0, sd * 25], { parent: hn, gloss: true });
    b.p('cone', MAGMA, [-sd * 0.2, 0.85, 0], [0.1, 0.3, 0.1], [0, 0, sd * 40], { parent: hn, glow: 2, shadow: false });
  }
  const crown = b.g([0, 0.5, 0], null, head);
  b.a(crown, 'p2spin', { sp: 0.5, r: 3 });
  around(7, (a, i) => flame(b, crown, [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], 0.75 + (i % 2) * 0.3, i % 2 ? LAVA : MAGMA, 6 + i));
  ring(b, GOLD, [0, -0.05, 0], 0.42, crown, { thin: true, th: 3.08 });
  // mantle of lava drips
  const cape = b.g([0, 0.7, -0.62], [8, 0, 0], torso);
  b.a(cape, 'stride', { ax: 'x', amp: 0.08, r: 1, ph: 1 });
  for (let k = -2; k <= 2; k++) {
    const st = b.g([k * 0.32, 0, 0], null, cape);
    b.a(st, 'swing', { ax: 'x', amp: 0.08, sp: 1.3, ph: k });
    b.p('box', k % 2 ? 0x8a1a10 : 0xb8301a, [0, -0.85, 0], [0.3, 1.8, 0.06], [0, 0, k * 2], { parent: st });
    const drip = b.p('sphere', LAVA, [0, -1.8, 0.02], [0.18, 0.28, 0.18], null, { parent: st, glow: 2.4, shadow: false });
    b.a(drip, 'pulse', { amp: 0.25, sp: 3, ph: k });
  }
  // orbiting obsidian shards + embers
  orbiters(b, g, [0, 2.8, 0], 6, 2.4, (p, pos, a) => {
    b.p('oct', OBS3, pos, [0.3, 0.7, 0.3], [a * 30, 0, 20], { parent: p, flat: true, gloss: true });
    b.p('oct', MAGMA, [pos[0], pos[1], pos[2]], [0.12, 0.3, 0.12], null, { parent: p, glow: 2.2, shadow: false });
  }, { sp: 0.6, bob: 0.3, p2: 3 });
  orbiters(b, g, [0, 1.5, 0], 8, 1.9, (p, pos) => b.p('sphere', EMBER, pos, 0.1, null, { parent: p, glow: 3 }), { sp: -1.1, bob: 0.5 });
  puffs(b, torso, [0, 1.9, -0.3], 0x3a3446, 3, 1.4);
};
