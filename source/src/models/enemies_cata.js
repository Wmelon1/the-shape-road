// CATASTROPHIC - Ancient Ruins: sandstone, weathered statuary, gold leaf, lapis and jade glyph-light.
// Every unit here is unique and themed on a forgotten temple civilisation.
import { INK, GOLD, WHITE, TAU, R2D, rnd, around, orb, ring, beadEyes, glowEyes, leg, arm, wing, chain, puffs, orbiters, core, grip } from './enemy_kit.js';

export const M = {};
const SAND = 0xd8c39a, SAND2 = 0xbfa877, SAND3 = 0x9c8a62, STONE = 0xa9a196, STONE2 = 0x8a8478, JADE = 0x3ff0d0, LAPIS = 0x2f5fb8, MOSS = 0x6a9a4a, BANDAGE = 0xe8dcc0, BLACK = 0x2a2a34;

const glyphs = (b, parent, pts, col = JADE, glow = 2.2) => {
  for (const [x, y, z, ry, w, h] of pts) b.p('box', col, [x, y, z], [w ?? 0.14, h ?? 0.04, 0.02], [0, ry ?? 0, 0], { parent, glow, shadow: false });
};
const mossPatch = (b, parent, pos, s = 1) => b.p('ico1', MOSS, pos, [0.5 * s, 0.18 * s, 0.45 * s], null, { parent, flat: true, shadow: false });

// ---------------------------------------------------------------- Rubble Wanderer
M.rubble = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.12 });
  const bod = b.g([0, 0.85, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.08, r: 1 });
  b.p('dod', SAND2, [0, 0, 0], [0.75, 0.7, 0.65], null, { parent: bod, flat: true });
  b.p('box', SAND, [0.15, 0.32, 0.05], [0.35, 0.22, 0.3], [0, 20, 10], { parent: bod, flat: true });
  mossPatch(b, bod, [-0.1, 0.38, -0.05], 0.8);
  core(b, bod, [0, 0, 0.3], JADE, [0.2, 0.2, 0.08], { geo: 'oct' });
  glyphs(b, bod, [[0, -0.18, 0.31, 0, 0.3]]);
  const head = b.g([0, 0.6, 0.02], null, bod);
  b.a(head, 'float', { amp: 0.05, sp: 1.8 });
  b.a(head, 'glance', { ax: 'y', amp: 0.35, sp: 0.6 });
  b.p('box', SAND, [0, 0, 0], [0.42, 0.36, 0.38], [0, 0, 6], { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.03, 0.2], col: JADE, s: 0.6, sep: 0.08, geo: 'sphere', size: [0.07, 0.07, 0.03] });
  for (const sd of [-1, 1]) {
    leg(b, g, [sd * 0.24, 0.55, 0], { len: 0.55, th: 0.22, col: SAND2, ph: sd > 0 ? 0 : Math.PI, amp: 0.55, geo: 'dod', flat: true, joint: false, footGeo: 'box', footCol: SAND3 });
    arm(b, bod, [sd * 0.5, 0.15, 0], { sd, len: 0.6, th: 0.18, col: SAND2, fistCol: SAND3, geo: 'dod', flat: true, spread: 14, elbow: 20, fistK: 1.6 });
  }
};

// ---------------------------------------------------------------- Glyph Wisp (fleeing tablet)
M.glyphwisp = (b) => {
  const g = b.g([0, 1.0, 0]);
  b.a(g, 'bob', { amp: 0.18, sp: 3.5 });
  const tab = b.g([0, 0, 0], [-12, 0, 0], g);
  b.a(tab, 'wobble', { amp: 0.15, sp: 3 });
  b.p('box', SAND, [0, 0, 0], [0.75, 0.95, 0.14], null, { parent: tab, flat: true });
  b.p('box', SAND2, [0, 0.52, 0], [0.82, 0.1, 0.18], null, { parent: tab, flat: true });
  glyphs(b, tab, [[0, 0.25, 0.08, 0, 0.45], [-0.15, 0.05, 0.08, 0, 0.12, 0.2], [0.15, 0.05, 0.08, 0, 0.12, 0.2], [0, -0.2, 0.08, 0, 0.4], [0, -0.35, 0.08, 0, 0.2]]);
  const eye = core(b, tab, [0, 0.08, 0.09], JADE, [0.16, 0.1, 0.03], { geo: 'sphere', sp: 4 });
  for (let i = 0; i < 4; i++) {
    const t = b.p('box', JADE, [0, -0.1, -0.35 - i * 0.28], [0.12 - i * 0.02, 0.04, 0.12 - i * 0.02], [0, i * 30, 45], { parent: g, glow: 2, shadow: false });
    b.a(t, 'float', { amp: 0.08, sp: 5, ph: i });
  }
  orbiters(b, g, [0, 0, 0], 3, 0.6, (p, pos, a) => b.p('box', SAND2, pos, [0.14, 0.14, 0.05], [0, -a * R2D, 0], { parent: p, flat: true }), { sp: 3 });
};

// ---------------------------------------------------------------- Pillar Sentinel
M.pillar = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.28, 0.6, 0], { len: 0.6, th: 0.28, col: STONE2, ph: sd > 0 ? 0 : Math.PI, amp: 0.45, geo: 'box', flat: true, joint: false, footGeo: 'box', footCol: STONE2 });
  const col = b.g([0, 0.6, 0], null, g);
  b.a(col, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.p('box', STONE2, [0, 0.08, 0], [0.85, 0.16, 0.85], null, { parent: col, flat: true });
  b.p('cyl', STONE, [0, 0.75, 0], [0.62, 1.2, 0.62], null, { parent: col });
  around(8, (a) => b.p('box', STONE2, [Math.cos(a) * 0.31, 0.75, Math.sin(a) * 0.31], [0.04, 1.15, 0.04], null, { parent: col, shadow: false }));
  b.p('cyl8', STONE, [0.12, 1.45, 0.05], [0.58, 0.3, 0.58], [0, 0, 12], { parent: col, flat: true });
  b.p('box', STONE2, [0.15, 1.65, 0.05], [0.85, 0.16, 0.85], [0, 0, 12], { parent: col, flat: true });
  mossPatch(b, col, [-0.1, 1.75, 0.0], 1);
  for (let i = 0; i < 3; i++) {
    const deb = b.p('dod', STONE, [0.5, 1.9 + i * 0.12, 0], 0.14 - i * 0.03, null, { parent: col, flat: true, shadow: false });
    b.a(deb, 'orbit', { r: 0.5, sp: 1.6, ph: i * 2, amp: 0.1 });
  }
  const eye = b.g([0, 1.0, 0.32], null, col);
  b.a(eye, 'glance', { ax: 'x', amp: 0.06, sp: 0.8, prop: 'pos' });
  b.p('sphere', BLACK, [0, 0, 0], [0.26, 0.2, 0.06], null, { parent: eye, shadow: false });
  core(b, eye, [0, 0, 0.02], JADE, [0.16, 0.12, 0.04], { sp: 2.5 });
  glyphs(b, col, [[0, 0.45, 0.32, 0, 0.25], [0, 0.35, 0.32, 0, 0.15]]);
};

// ---------------------------------------------------------------- Sphinxling
M.sphinxling = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  const bod = b.g([0, 0.7, 0], null, g);
  b.a(bod, 'stride', { ax: 'x', amp: 0.08, r: 2 });
  orb(b, SAND, [0, 0, -0.1], [0.65, 0.55, 1.15], bod, { geo: 'dod', flat: true });
  const head = b.g([0, 0.38, 0.55], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.5 });
  b.a(head, 'stride', { ax: 'x', amp: 0.08, r: 2, ph: 1 });
  b.p('dod', SAND, [0, 0, 0], [0.5, 0.5, 0.45], null, { parent: head, flat: true });
  // striped nemes headdress
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) b.p('box', k % 2 ? LAPIS : GOLD, [sd * 0.28, -0.05 - k * 0.15, -0.05], [0.12, 0.15, 0.4], [0, 0, sd * 10], { parent: head });
  b.p('box', GOLD, [0, 0.24, -0.05], [0.56, 0.08, 0.48], null, { parent: head, gloss: true });
  b.p('cone', GOLD, [0, 0.32, 0.2], [0.08, 0.16, 0.08], null, { parent: head, glow: 1.2 });
  glowEyes(b, head, { pos: [0, 0.05, 0.22], col: JADE, s: 0.55, sep: 0.1 });
  b.p('box', SAND2, [0, -0.25, 0.1], [0.12, 0.18, 0.08], null, { parent: head });
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.24, 0.55, sz * 0.4], { len: 0.55, th: 0.17, col: SAND2, ph: i === 0 || i === 3 ? 0 : Math.PI, amp: 0.65, geo: 'cyl8', joint: false, footCol: SAND }));
  chain(b, bod, [0, 0.1, -0.68], { n: 4, step: [0, 0.12, -0.12], d: 0.12, col: SAND2, tipCol: LAPIS, ax: 'y', amp: 0.45, sp: 3 });
  b.p('box', GOLD, [0, 0.25, 0.32], [0.45, 0.06, 0.2], null, { parent: bod, gloss: true });
};

// ---------------------------------------------------------------- Obelisk Drifter (flying)
M.obelisk = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.15, sp: 1.4 });
  const ob = b.g([0, 0, 0], null, g);
  b.a(ob, 'wobble', { amp: 0.06, sp: 1 });
  b.p('frustum4', SAND, [0, 0, 0], [0.55, 1.5, 0.55], null, { parent: ob, flat: true });
  b.p('pyr', GOLD, [0, 0.92, 0], [0.38, 0.35, 0.38], null, { parent: ob, gloss: true, glow: 1.1 });
  for (const sd of [-1, 1]) glyphs(b, ob, [[0, 0.35, sd * 0.22, sd > 0 ? 0 : 180, 0.16, 0.05], [0, 0.1, sd * 0.24, sd > 0 ? 0 : 180, 0.05, 0.25], [0, -0.2, sd * 0.25, sd > 0 ? 0 : 180, 0.18, 0.05]]);
  core(b, ob, [0, 0.45, 0.2], JADE, [0.12, 0.12, 0.04], { geo: 'oct' });
  const r1 = orbiters(b, g, [0, -0.1, 0], 6, 0.75, (p, pos, a) => b.p('box', SAND2, pos, [0.22, 0.2, 0.22], [a * 40, a * R2D, 20], { parent: p, flat: true }), { sp: 1.2 });
  const r2 = orbiters(b, g, [0, 0.35, 0], 4, 0.55, (p, pos) => b.p('dod', STONE, pos, 0.14, null, { parent: p, flat: true }), { sp: -2, rot: [25, 0, 0] });
  const rr = ring(b, JADE, [0, -0.1, 0], 0.75, g, { thin: true, glow: 1.8, th: 1.5 });
  b.a(rr, 'pulse', { amp: 0.06, sp: 2 });
};

// ---------------------------------------------------------------- Sarcophagus Bearer / Relic Husk
const mummy = (b, parent, pos, s, ph) => {
  const m = b.g(pos, null, parent);
  for (const sd of [-1, 1]) leg(b, m, [sd * 0.13 * s, 0.5 * s, 0], { len: 0.5 * s, th: 0.14 * s, col: BANDAGE, ph: ph + (sd > 0 ? 0 : Math.PI), amp: 0.5, geo: 'cyl8', joint: false, footCol: SAND3 });
  const bod = b.g([0, 0.5 * s, 0], null, m);
  b.a(bod, 'stride', { ax: 'z', amp: 0.1, r: 1, ph });
  b.p('cyl8', BANDAGE, [0, 0.3 * s, 0], [0.4 * s, 0.6 * s, 0.32 * s], null, { parent: bod });
  for (let k = 0; k < 4; k++) b.p('box', 0xcfc2a2, [0, 0.08 * s + k * 0.14 * s, 0.17 * s], [0.42 * s, 0.04 * s, 0.02], [0, 0, (k % 2 ? 8 : -8)], { parent: bod, shadow: false });
  const hd = b.g([0, 0.72 * s, 0], null, bod);
  b.a(hd, 'fidget', { ax: 'z', amp: 0.3, r: rnd(2, 4), dur: 0.6 });
  orb(b, BANDAGE, [0, 0, 0], 0.32 * s, hd);
  b.p('box', 0xcfc2a2, [0, 0.02, 0.15 * s], [0.32 * s, 0.04 * s, 0.02], [0, 0, 12], { parent: hd, shadow: false });
  glowEyes(b, hd, { pos: [0, 0.03 * s, 0.15 * s], col: JADE, s: 0.45 * s, sep: 0.07, geo: 'sphere', size: [0.05 * s, 0.05 * s, 0.02] });
  return { m, bod };
};
M.relichusk = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.1 });
  const { bod } = mummy(b, g, [0, 0, 0], 1.5, 0);
  for (const sd of [-1, 1]) {
    const A = arm(b, bod, [sd * 0.3, 0.75, 0], { sd, len: 0.6, th: 0.12, col: BANDAGE, fistCol: BANDAGE, rot: [-80, 0, sd * 8], swing: 0.15 });
    const tr = b.g([0, -0.1, 0], null, A.hand);
    b.a(tr, 'swing', { ax: 'x', amp: 0.4, sp: 3, ph: sd });
    b.p('box', 0xcfc2a2, [0, -0.15, 0], [0.06, 0.3, 0.01], null, { parent: tr, shadow: false });
  }
};
M.sarcophagus = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  mummy(b, g, [-0.42, 0, 0], 1.25, 0);
  mummy(b, g, [0.42, 0, 0], 1.25, Math.PI);
  const sar = b.g([0, 1.88, 0], null, g);
  b.a(sar, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.p('box', SAND2, [0, 0, 0], [0.95, 0.4, 1.7], null, { parent: sar, flat: true });
  const lid = b.g([0, 0.25, 0], null, sar);
  b.a(lid, 'fidget', { ax: 'x', amp: 0.12, r: 1.4, dur: 0.3 });
  b.a(lid, 'fidget', { ax: 'y', amp: 0.08, prop: 'pos', r: 2.1, dur: 0.25 });
  b.p('box', GOLD, [0, 0, 0], [0.98, 0.12, 1.72], null, { parent: lid, gloss: true });
  b.p('sphere', GOLD, [0, 0.12, 0.55], [0.42, 0.2, 0.42], null, { parent: lid, gloss: true });
  for (const sd of [-1, 1]) b.p('box', LAPIS, [sd * 0.17, 0.12, 0.45], [0.08, 0.06, 0.55], null, { parent: lid, shadow: false });
  glyphs(b, lid, [[0, 0.08, -0.2, 0, 0.5, 0.04], [0, 0.08, -0.45, 0, 0.3, 0.04]]);
  const glow = core(b, sar, [0, 0.12, 0.86], JADE, [0.6, 0.06, 0.03], { geo: 'box', sp: 6 });
};

// ---------------------------------------------------------------- Veiled Specter (stealth)
M.specter = (b) => {
  const g = b.g([0, 0.5, 0]);
  b.a(g, 'bob', { amp: 0.15, sp: 1.4 });
  const cloth = b.g([0, 0.55, 0], null, g);
  b.a(cloth, 'wobble', { amp: 0.06, sp: 1.3 });
  b.p('cone', 0xe8dcc0, [0, -0.2, 0], [1.0, 1.4, 0.85], null, { parent: cloth, opacity: 0.6 });
  for (let k = 0; k < 6; k++) {
    const tt = b.g([Math.cos(k * 1.05) * 0.4, -0.88, Math.sin(k * 1.05) * 0.32], null, cloth);
    b.a(tt, 'swing', { ax: k % 2 ? 'x' : 'z', amp: 0.3, sp: 2.4, ph: k });
    b.p('cone', 0xd8ccb0, [0, -0.15, 0], [0.18, 0.35, 0.1], [180, 0, 0], { parent: tt, opacity: 0.6, shadow: false });
  }
  const mask = b.g([0, 0.35, 0.3], null, cloth);
  b.a(mask, 'glance', { ax: 'y', amp: 0.4, sp: 0.5 });
  b.p('sphere', GOLD, [0, 0, 0], [0.5, 0.62, 0.16], null, { parent: mask, gloss: true });
  for (const sd of [-1, 1]) b.p('box', LAPIS, [sd * 0.12, 0.08, 0.06], [0.14, 0.04, 0.03], [0, 0, sd * 8], { parent: mask, shadow: false });
  glowEyes(b, mask, { pos: [0, 0.03, 0.08], col: JADE, s: 0.6, sep: 0.12, geo: 'sphere', size: [0.07, 0.05, 0.03] });
  b.p('box', LAPIS, [0, -0.18, 0.07], [0.04, 0.2, 0.02], null, { parent: mask, shadow: false });
  orbiters(b, g, [0, 0.4, 0], 3, 0.7, (p, pos) => b.p('box', JADE, pos, [0.12, 0.04, 0.02], null, { parent: p, glow: 2, opacity: 0.8 }), { sp: 1.5 });
};

// ---------------------------------------------------------------- Shrine Keeper (walking shrine)
M.shrinekeeper = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  for (const sd of [-1, 1]) for (const z of [-0.3, 0.3]) leg(b, g, [sd * 0.38, 0.55, z], { len: 0.55, th: 0.16, col: SAND3, ph: (sd > 0) === z > 0 ? 0 : Math.PI, amp: 0.5, geo: 'cyl8', joint: false, footGeo: 'box', footCol: SAND3 });
  const sh = b.g([0, 0.6, 0], null, g);
  b.a(sh, 'stride', { ax: 'z', amp: 0.04, r: 1 });
  b.p('box', SAND2, [0, 0.08, 0], [1.05, 0.16, 1.0], null, { parent: sh, flat: true });
  for (const [x, z] of [[-0.42, 0.38], [0.42, 0.38], [-0.42, -0.38], [0.42, -0.38]]) b.p('cyl', SAND, [x, 0.55, z], [0.14, 0.8, 0.14], null, { parent: sh });
  b.p('box', SAND2, [0, 1.0, 0], [1.2, 0.12, 1.15], null, { parent: sh, flat: true });
  b.p('pyr', 0xb8562a, [0, 1.3, 0], [1.25, 0.5, 1.2], null, { parent: sh, flat: true });
  b.p('sphere', GOLD, [0, 1.6, 0], 0.14, null, { parent: sh, gloss: true });
  // idol inside with a healing glow
  const idol = b.g([0, 0.4, 0], null, sh);
  b.a(idol, 'act', { prop: 'scale', amp: 0.3, when: 'heal' });
  orb(b, GOLD, [0, 0.1, 0], [0.3, 0.4, 0.3], idol);
  core(b, idol, [0, 0.38, 0], JADE, 0.2, { sp: 2.4 });
  for (const sd of [-1, 1]) {
    const bell = b.g([sd * 0.5, 0.9, 0.5], null, sh);
    b.a(bell, 'stride', { ax: 'z', amp: 0.4, r: 1, ph: sd });
    b.p('cyl8', BLACK, [0, -0.08, 0], [0.02, 0.15, 0.02], null, { parent: bell, shadow: false });
    b.p('cone', GOLD, [0, -0.22, 0], [0.16, 0.18, 0.16], null, { parent: bell, gloss: true });
  }
  puffs(b, sh, [0.3, 1.25, 0.3], 0xd8d0c0, 2, 0.6);
  const halo = b.p('ring', JADE, [0, 0.05, 0], 1.7, null, { glow: 1.3, shadow: false });
  b.a(halo, 'pulse', { amp: 0.1, sp: 2 });
};

// ---------------------------------------------------------------- Gilded Scarab (flying, shielded)
M.scarab = (b) => {
  const g = b.g();
  b.a(g, 'bob', { amp: 0.14, sp: 2.4 });
  const bod = b.g([0, 0, 0], null, g);
  b.a(bod, 'wobble', { amp: 0.06, sp: 2 });
  b.p('sphere', 0x1a3a6a, [0, -0.05, 0], [0.8, 0.45, 1.05], null, { parent: bod, gloss: true });
  for (const sd of [-1, 1]) {
    const sh = b.g([sd * 0.05, 0.1, 0.1], null, bod);
    b.a(sh, 'flap', { ax: 'z', amp: 0.25, sp: 3, ph: sd > 0 ? 0 : Math.PI });
    b.p('sphere', GOLD, [sd * 0.2, 0.05, -0.1], [0.45, 0.35, 0.95], [0, 0, sd * 10], { parent: sh, gloss: true });
    b.p('box', LAPIS, [sd * 0.22, 0.2, -0.1], [0.05, 0.04, 0.7], null, { parent: sh, shadow: false });
    wing(b, bod, [sd * 0.15, 0.1, 0], sd, { style: 'insect', col: 0x9fe8ff, col2: 0xbff4ff, size: 0.95, amp: 0.55, sp: 22, opacity: 0.5 });
    for (let k = 0; k < 3; k++) {
      const lg = b.p('cyl8', BLACK, [sd * 0.38, -0.25, 0.25 - k * 0.25], [0.04, 0.3, 0.04], [0, 0, sd * 40], { parent: bod, shadow: false });
      b.a(lg, 'swing', { ax: 'x', amp: 0.25, sp: 4, ph: k });
    }
  }
  const head = b.g([0, 0, 0.55], null, bod);
  b.p('sphere', 0x1a3a6a, [0, 0, 0], [0.42, 0.28, 0.32], null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) b.p('cone', GOLD, [sd * 0.12, 0.05, 0.2], [0.05, 0.22, 0.05], [70, 0, -sd * 20], { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.05, 0.13], col: JADE, s: 0.45, sep: 0.2, geo: 'sphere', size: [0.06, 0.06, 0.03] });
  // the sun disc it rolls
  const sun = b.g([0, 0.45, -0.05], null, bod);
  b.a(sun, 'spin', { ax: 'z', sp: 2 });
  b.p('cyl', 0xffb347, [0, 0, 0], [0.42, 0.05, 0.42], [90, 0, 0], { parent: sun, glow: 2.2 });
  around(8, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.3, Math.sin(a) * 0.3, 0], [0.06, 0.16, 0.04], [0, 0, a * R2D - 90], { parent: sun, glow: 1.4, shadow: false }));
};

// ---------------------------------------------------------------- Moss Colossus
M.mosscolossus = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.45, 0.65, 0], { len: 0.65, th: 0.42, col: STONE2, ph: sd > 0 ? 0 : Math.PI, amp: 0.35, geo: 'dod', flat: true, joint: false, footGeo: 'box', footCol: STONE2 });
  const up = b.g([0, 0.7, 0], [12, 0, 0], g);
  b.a(up, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.a(up, 'breathe', { amp: 0.03, sp: 1.2 });
  b.p('dod', STONE, [0, 0.75, 0], [1.6, 1.35, 1.35], null, { parent: up, flat: true });
  b.p('ico1', MOSS, [0, 1.3, -0.1], [1.55, 0.6, 1.3], null, { parent: up, flat: true });
  around(4, (a, i) => b.p('ico1', i % 2 ? 0x5a8a3a : 0x7aaa4a, [Math.cos(a) * 0.55, 1.15, Math.sin(a) * 0.45], 0.55, null, { parent: up, flat: true }), 0.4);
  // little trees on its back
  for (const [x, z, h] of [[-0.35, -0.2, 0.7], [0.35, -0.3, 0.55], [0, 0.15, 0.45]]) {
    const tr = b.g([x, 1.5, z], null, up);
    b.a(tr, 'swing', { ax: 'z', amp: 0.08, sp: 1.6, ph: x });
    b.p('cyl8', 0x7a5030, [0, h * 0.4, 0], [0.08, h * 0.8, 0.08], null, { parent: tr });
    b.p('ico1', 0x5aa84a, [0, h * 0.9, 0], [0.5, 0.45, 0.5], null, { parent: tr, flat: true });
  }
  around(5, (a, i) => b.p('sphere', [0xff9ec7, 0xffe066, 0xffffff][i % 3], [Math.cos(a) * 0.65, 1.45, Math.sin(a) * 0.5], 0.09, null, { parent: up, shadow: false }), 0.2);
  const face = b.g([0, 0.75, 0.65], null, up);
  b.a(face, 'glance', { ax: 'y', amp: 0.2, sp: 0.35 });
  glowEyes(b, face, { pos: [0, 0.1, 0.05], col: JADE, s: 0.9, sep: 0.13 });
  b.p('box', BLACK, [0, -0.2, 0.05], [0.4, 0.06, 0.04], null, { parent: face, shadow: false });
  core(b, up, [0, 0.4, 0.68], JADE, [0.18, 0.18, 0.06], { geo: 'oct' });
  for (const sd of [-1, 1]) {
    const A = arm(b, up, [sd * 0.95, 1.0, 0], { sd, len: 1.15, th: 0.38, col: STONE2, fistCol: STONE, geo: 'dod', flat: true, spread: 16, elbow: 20, fistK: 1.9, swing: 0.3 });
    mossPatch(b, A.sw, [0, 0.15, 0], 1);
    const vine = chain(b, A.el, [0.1, -0.2, 0.1], { n: 3, step: [0, -0.18, 0], d: 0.1, col: MOSS, tipCol: 0xff9ec7, amp: 0.3 });
  }
};

// ---------------------------------------------------------------- Ruin Golem (temple blocks + jade heart)
M.ruingolem = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) {
    const L = leg(b, g, [sd * 0.42, 0.75, 0], { len: 0.75, th: 0.36, col: SAND2, ph: sd > 0 ? 0 : Math.PI, amp: 0.38, geo: 'box', flat: true, jointCol: JADE, footGeo: 'box', footCol: SAND3 });
  }
  const up = b.g([0, 0.8, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  const blocks = [[0, 0.35, 0, 1.0, 0.4, 0.7], [0, 0.85, 0, 1.3, 0.55, 0.8], [-0.35, 1.3, 0, 0.55, 0.35, 0.65], [0.35, 1.3, 0, 0.55, 0.35, 0.65]];
  blocks.forEach(([x, y, z, w, h, d], i) => {
    const bl = b.g([x, y, z], null, up);
    b.a(bl, 'float', { amp: 0.035, sp: 1.4 + i * 0.3 });
    b.p('box', i % 2 ? SAND : SAND2, [0, 0, 0], [w, h, d], null, { parent: bl, flat: true });
    glyphs(b, bl, [[0, 0, d / 2 + 0.01, 0, w * 0.5, 0.04]], GOLD, 1.2);
  });
  const heart = b.g([0, 0.85, 0.42], null, up);
  b.a(heart, 'spin', { sp: 1.2 });
  core(b, heart, [0, 0, 0], JADE, [0.35, 0.45, 0.35], { geo: 'oct', sp: 2 });
  around(3, (a) => b.p('torusThin', JADE, [0, 0, 0], 0.7, [a * R2D, 0, 60], { parent: heart, glow: 1.6, shadow: false }));
  const head = b.g([0, 1.75, 0.05], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.4 });
  b.p('box', SAND, [0, 0, 0], [0.55, 0.45, 0.5], null, { parent: head, flat: true });
  b.p('box', GOLD, [0, 0.27, 0], [0.62, 0.08, 0.56], null, { parent: head, gloss: true });
  glowEyes(b, head, { pos: [0, 0.02, 0.26], col: JADE, s: 0.8, sep: 0.11 });
  for (const sd of [-1, 1]) {
    const A = arm(b, up, [sd * 0.9, 1.15, 0], { sd, len: 1.05, th: 0.34, col: SAND2, foreCol: SAND, fistCol: SAND3, geo: 'box', flat: true, spread: 14, elbow: 22, fistK: 1.8 });
    b.p('box', JADE, [0, -0.5, 0.17], [0.05, 0.3, 0.02], null, { parent: A.sw, glow: 2, shadow: false });
  }
};

// ---------------------------------------------------------------- Echo Monolith (summons wisps)
M.monolith = (b) => {
  const g = b.g([0, 0.4, 0]);
  b.a(g, 'bob', { amp: 0.12, sp: 1.1 });
  const sl = b.g([0, 0.9, 0], null, g);
  b.a(sl, 'wobble', { amp: 0.04, sp: 0.9 });
  b.a(sl, 'act', { prop: 'scale', amp: 0.08, when: 'summon' });
  b.p('box', BLACK, [0, 0, 0], [0.9, 1.9, 0.35], null, { parent: sl, flat: true, gloss: true });
  b.p('box', 0x3a3a48, [0, 0, 0.18], [0.75, 1.75, 0.02], null, { parent: sl, shadow: false });
  glyphs(b, sl, [[0, 0.6, 0.2, 0, 0.5], [0, 0.4, 0.2, 0, 0.3], [-0.2, 0.15, 0.2, 0, 0.06, 0.3], [0.2, 0.15, 0.2, 0, 0.06, 0.3], [0, -0.15, 0.2, 0, 0.45], [0, -0.45, 0.2, 0, 0.3], [0, -0.65, 0.2, 0, 0.5]]);
  const eye = core(b, sl, [0, 0.15, 0.21], JADE, [0.18, 0.18, 0.04], { geo: 'oct', sp: 3 });
  const rings = b.g([0, 0.9, 0], null, g);
  for (let k = 0; k < 3; k++) {
    const r = b.g([0, 0, 0], [70 + k * 20, k * 40, 0], rings);
    b.a(r, 'spin', { ax: 'z', sp: (k % 2 ? -1 : 1) * (0.8 + k * 0.4) });
    ring(b, JADE, [0, 0, 0], 0.9 + k * 0.18, r, { rot: [0, 0, 0], thin: true, glow: 1.6, th: 1.5 });
  }
  b.a(rings, 'act', { prop: 'scale', amp: 0.5, when: 'summon' });
  orbiters(b, g, [0, 0.2, 0], 5, 1.0, (p, pos, a) => b.p('box', SAND2, pos, [0.2, 0.2, 0.2], [a * 30, 0, 20], { parent: p, flat: true }), { sp: 0.8 });
};

// ---------------------------------------------------------------- Sunstone Idol (shield aura)
M.sunidol = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.06 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.25, 0.5, 0], { len: 0.5, th: 0.24, col: SAND2, ph: sd > 0 ? 0 : Math.PI, amp: 0.45, geo: 'box', flat: true, joint: false, footGeo: 'box', footCol: SAND3 });
  const bod = b.g([0, 0.55, 0], null, g);
  b.a(bod, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.p('frustum4', SAND, [0, 0.5, 0], [0.85, 1.0, 0.65], [180, 0, 0], { parent: bod, flat: true });
  b.p('box', GOLD, [0, 0.55, 0.33], [0.5, 0.6, 0.03], null, { parent: bod, gloss: true });
  b.p('box', LAPIS, [0, 0.55, 0.35], [0.3, 0.4, 0.02], null, { parent: bod, shadow: false });
  const head = b.g([0, 1.25, 0], null, bod);
  b.a(head, 'glance', { ax: 'y', amp: 0.25, sp: 0.4 });
  b.p('box', SAND, [0, 0, 0], [0.5, 0.5, 0.45], null, { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.04, 0.23], col: 0xffb347, s: 0.7, sep: 0.1 });
  // sun disc halo
  const sun = b.g([0, 0.1, -0.3], null, head);
  b.a(sun, 'spin', { ax: 'z', sp: 0.7 });
  b.a(sun, 'act', { prop: 'scale', amp: 0.35, when: 'shield' });
  b.p('cyl', 0xffb347, [0, 0, 0], [1.0, 0.06, 1.0], [90, 0, 0], { parent: sun, glow: 1.8 });
  ring(b, GOLD, [0, 0, 0.03], 0.52, sun, { rot: [0, 0, 0], thin: true, th: 3.08 });
  around(12, (a, i) => b.p('cone', i % 2 ? GOLD : 0xffe066, [Math.cos(a) * 0.68, Math.sin(a) * 0.68, 0], [0.1, 0.3 + (i % 2) * 0.15, 0.05], [0, 0, a * R2D - 90], { parent: sun, glow: 1.4, shadow: false }));
  for (const sd of [-1, 1]) arm(b, bod, [sd * 0.5, 0.85, 0], { sd, len: 0.55, th: 0.15, col: SAND2, fistCol: GOLD, spread: 25, elbow: 60, swing: 0.15, act: [{ ax: 'z', amp: sd * 1.4, when: 'shield' }] });
};

// ---------------------------------------------------------------- Temple Hound
M.templehound = (b) => {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.14 });
  const bod = b.g([0, 0.8, 0], null, g);
  b.a(bod, 'stride', { ax: 'x', amp: 0.1, r: 2, ph: 0.4 });
  orb(b, BLACK, [0, 0, -0.1], [0.5, 0.5, 1.2], bod);
  b.p('box', GOLD, [0, 0.12, 0.42], [0.55, 0.12, 0.28], [-30, 0, 0], { parent: bod, gloss: true });
  for (let k = 0; k < 3; k++) b.p('box', k % 2 ? LAPIS : GOLD, [0, 0.0 - k * 0.07, 0.5 + k * 0.02], [0.5 - k * 0.05, 0.06, 0.05], [-30, 0, 0], { parent: bod, shadow: false });
  const head = b.g([0, 0.35, 0.65], null, bod);
  b.a(head, 'stride', { ax: 'x', amp: 0.12, r: 2, ph: 1.4 });
  b.a(head, 'glance', { ax: 'y', amp: 0.2, sp: 0.6 });
  b.p('dod', BLACK, [0, 0, 0], [0.38, 0.36, 0.42], null, { parent: head, flat: true });
  b.p('box', BLACK, [0, -0.06, 0.28], [0.16, 0.14, 0.36], null, { parent: head });
  glowEyes(b, head, { pos: [0, 0.06, 0.18], col: GOLD, s: 0.55, sep: 0.1, tilt: 20 });
  for (const sd of [-1, 1]) {
    const ear = b.g([sd * 0.12, 0.18, -0.05], [0, 0, -sd * 8], head);
    b.a(ear, 'stride', { ax: 'x', amp: 0.15, r: 2, ph: 2 });
    b.p('pyr', BLACK, [0, 0.25, 0], [0.16, 0.55, 0.1], null, { parent: ear, flat: true });
    b.p('box', GOLD, [0, 0.05, 0.04], [0.12, 0.04, 0.02], null, { parent: ear, shadow: false });
  }
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(([sx, sz], i) => leg(b, g, [sx * 0.2, 0.68, sz * 0.4], { len: 0.68, th: 0.12, col: BLACK, ph: i < 2 ? (sx > 0 ? 0 : 0.5) : (sx > 0 ? Math.PI : Math.PI + 0.5), amp: 0.8, geo: 'cyl8', jointCol: GOLD, footCol: BLACK }));
  chain(b, bod, [0, 0.15, -0.72], { n: 4, step: [0, -0.05, -0.15], d: 0.12, col: BLACK, tipCol: GOLD, ax: 'y', amp: 0.4, sp: 6 });
  for (let i = 0; i < 3; i++) {
    const t = b.p('box', JADE, [0, 0.2, -0.9 - i * 0.3], 0.08, [45, 45, 0], { parent: g, glow: 2, shadow: false });
    b.a(t, 'float', { amp: 0.1, sp: 6, ph: i });
  }
};

// ================================================================ MINIBOSSES
// The Weeping Statue: a winged mourner with hands over its face, crying jade tears.
// Its stomp spreads the wings and petrifies towers.
M.weeping = (b) => {
  const MAR = 0xe0dcd2, MAR2 = 0xc4beb0;
  const g = b.g([0, 0.3, 0]);
  b.a(g, 'bob', { amp: 0.1, sp: 0.9 });
  const robe = b.g([0, 0, 0], null, g);
  b.a(robe, 'stride', { ax: 'z', amp: 0.04, r: 1 });
  b.p('cone', MAR2, [0, 0.95, 0], [1.3, 1.9, 1.15], null, { parent: robe });
  for (let k = 0; k < 6; k++) b.p('box', MAR, [Math.cos(k * 1.05) * 0.45, 0.6, Math.sin(k * 1.05) * 0.42], [0.05, 1.1, 0.05], [Math.sin(k * 1.05) * 12, 0, -Math.cos(k * 1.05) * 12], { parent: robe, shadow: false });
  const up = b.g([0, 1.85, 0], null, robe);
  b.a(up, 'breathe', { amp: 0.03, sp: 0.8 });
  b.a(up, 'act', { ax: 'x', amp: -0.35, when: 'stomp' });
  orb(b, MAR, [0, 0, 0], [0.75, 0.7, 0.55], up);
  const head = b.g([0, 0.58, 0.05], [18, 0, 0], up);
  b.a(head, 'act', { ax: 'x', amp: -0.6, when: 'stomp' });
  orb(b, MAR, [0, 0, 0], 0.55, head);
  b.p('cone', MAR2, [0, 0.12, -0.05], [0.65, 0.6, 0.6], null, { parent: head });
  // jade tears
  for (const sd of [-1, 1]) {
    const tr = b.p('sphere', JADE, [sd * 0.1, -0.1, 0.26], [0.05, 0.09, 0.04], null, { parent: head, glow: 2.6 });
    b.a(tr, 'hop', { amp: -0.4, r: 1.4, dur: 1.1, ph: sd > 0 ? 0 : 0.7 });
    b.p('box', JADE, [sd * 0.1, -0.05, 0.27], [0.02, 0.14, 0.01], null, { parent: head, glow: 1.6, shadow: false });
  }
  // hands over the face; spread wide on stomp
  for (const sd of [-1, 1]) {
    const A = arm(b, up, [sd * 0.4, 0.2, 0], { sd, len: 0.85, th: 0.15, col: MAR, fistCol: MAR, rot: [-95, 0, -sd * 30], swing: 0.02, act: [{ ax: 'x', amp: 1.2, when: 'stomp' }, { ax: 'z', amp: sd * 1.0, when: 'stomp' }] });
  }
  // folded stone wings that open on stomp
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.25, 0.25, -0.3], [0, sd * 20, sd * -10], up);
    b.a(w, 'act', { ax: 'z', amp: -sd * 1.0, when: 'stomp' });
    b.a(w, 'swing', { ax: 'z', amp: 0.05, sp: 0.8, ph: sd });
    for (let k = 0; k < 4; k++) b.p('leaf', k % 2 ? MAR2 : MAR, [sd * (0.35 + k * 0.08), 0.5 - k * 0.32, -k * 0.05], [0.42, 1.15 - k * 0.15, 1.4], [0, 0, sd * (-18 + k * 14)], { parent: w });
  }
  // cracks that glow and a halo of floating debris
  const cr = b.g([0, 0, 0], null, up);
  for (const [x, y, rz] of [[0.2, 0.1, 30], [-0.22, -0.05, -40], [0.05, -0.2, 80]]) b.p('box', JADE, [x, y, 0.28], [0.04, 0.25, 0.02], [0, 0, rz], { parent: cr, glow: 2.2, shadow: false });
  const halo = orbiters(b, g, [0, 2.9, -0.15], 7, 0.65, (p, pos) => b.p('dod', MAR2, pos, 0.15, null, { parent: p, flat: true }), { sp: 0.5 });
  b.a(halo, 'act', { prop: 'scale', amp: 1.2, when: 'stomp' });
};

// Gatewardens of Dawn and Dusk: twin halberd guardians wearing gate-arch shields.
function warden(b, MAIN, ACC, LIGHT, sunny) {
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.08 });
  for (const sd of [-1, 1]) leg(b, g, [sd * 0.45, 1.0, 0], { len: 1.0, th: 0.34, col: MAIN, ph: sd > 0 ? 0 : Math.PI, amp: 0.36, geo: 'box', flat: true, jointCol: ACC, footGeo: 'box', footCol: ACC });
  const up = b.g([0, 1.0, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.05, r: 1 });
  b.a(up, 'act', { ax: 'x', amp: -0.2, when: 'stomp|roar|snipe' });
  b.p('box', MAIN, [0, 0.25, 0], [1.0, 0.45, 0.7], null, { parent: up, flat: true });
  b.p('frustum4', MAIN, [0, 1.0, 0], [1.5, 1.1, 0.9], [180, 0, 0], { parent: up, flat: true });
  b.p('box', ACC, [0, 0.95, 0.45], [0.9, 0.85, 0.04], null, { parent: up, gloss: true });
  // gate arch on the chest
  b.p('box', 0x1a1a24, [0, 0.85, 0.48], [0.45, 0.6, 0.03], null, { parent: up, shadow: false });
  b.p('arc', ACC, [0, 1.15, 0.48], [0.46, 0.46, 0.8], null, { parent: up, gloss: true });
  core(b, up, [0, 0.85, 0.5], LIGHT, [0.3, 0.45, 0.02], { geo: 'box', sp: 1.5 });
  for (const sd of [-1, 1]) {
    b.p('box', ACC, [sd * 0.85, 1.45, 0], [0.55, 0.3, 0.7], [0, 0, -sd * 15], { parent: up, flat: true, gloss: true });
    b.p('pyr', MAIN, [sd * 0.95, 1.75, 0], [0.3, 0.4, 0.3], null, { parent: up, flat: true });
  }
  const head = b.g([0, 1.8, 0.05], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.3 });
  b.a(head, 'act', { ax: 'x', amp: -0.4, when: 'roar' });
  b.p('box', MAIN, [0, 0, 0], [0.6, 0.6, 0.55], null, { parent: head, flat: true });
  b.p('box', 0x1a1a24, [0, 0.05, 0.28], [0.45, 0.1, 0.02], null, { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.05, 0.29], col: LIGHT, s: 0.85, sep: 0.12 });
  // celestial crest: sun rays or a crescent moon
  const crest = b.g([0, 0.55, -0.05], null, head);
  b.a(crest, sunny ? 'spin' : 'swing', { ax: 'z', sp: 0.6, amp: 0.15 });
  if (sunny) {
    b.p('cyl', LIGHT, [0, 0, 0], [0.45, 0.06, 0.45], [90, 0, 0], { parent: crest, glow: 1.8 });
    around(10, (a) => b.p('cone', ACC, [Math.cos(a) * 0.35, Math.sin(a) * 0.35, 0], [0.08, 0.25, 0.05], [0, 0, a * R2D - 90], { parent: crest, glow: 1.3, shadow: false }));
  } else {
    b.p('torus', LIGHT, [0, 0, 0], [0.7, 0.7, 1.6], [0, 0, 40], { parent: crest, glow: 1.6 });
    b.p('sphere', MAIN, [0.12, 0.1, 0.02], 0.48, null, { parent: crest });
    around(4, (a) => b.p('star4', LIGHT, [Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0], 0.1, null, { parent: crest, glow: 2.2, shadow: false }));
  }
  // halberd + tower shield
  const A = arm(b, up, [0.95, 1.2, 0], { sd: 1, len: 1.25, th: 0.3, col: MAIN, fistCol: ACC, geo: 'box', flat: true, spread: 14, elbow: 40, act: [{ ax: 'x', amp: -1.8, when: 'snipe|stomp' }] });
  const hb = grip(b, A.hand, 40, 0.35, -0.3);
  b.p('cyl8', 0x3a2a1a, [0, 0.6, 0], [0.08, 3.0, 0.08], null, { parent: hb });
  b.p('blade', ACC, [0.18, 1.95, 0], [0.75, 0.9, 2], [0, 0, -90], { parent: hb, gloss: true });
  b.p('cone', ACC, [0, 2.25, 0], [0.1, 0.4, 0.1], null, { parent: hb, gloss: true });
  core(b, hb, [0, 1.95, 0.05], LIGHT, [0.1, 0.5, 0.02], { geo: 'box' });
  const S = arm(b, up, [-0.95, 1.2, 0.1], { sd: -1, len: 1.1, th: 0.3, col: MAIN, fistCol: ACC, geo: 'box', flat: true, spread: 10, elbow: 70, swing: 0.15, act: [{ ax: 'x', amp: -0.6, when: 'shield' }] });
  const sh = grip(b, S.hand, 70, 0.35);
  b.p('box', MAIN, [0, 0, 0], [0.95, 1.4, 0.12], null, { parent: sh, flat: true });
  b.p('arc', ACC, [0, 0.2, 0.07], [0.6, 0.6, 1], null, { parent: sh, gloss: true });
  b.p('box', ACC, [-0.3, -0.2, 0.07], [0.08, 0.8, 0.06], null, { parent: sh, shadow: false });
  b.p('box', ACC, [0.3, -0.2, 0.07], [0.08, 0.8, 0.06], null, { parent: sh, shadow: false });
  const sg = core(b, sh, [0, 0, 0.09], LIGHT, [0.4, 0.6, 0.02], { geo: 'box', glow: 1.6 });
  b.a(sg, 'act', { prop: 'scale', amp: 0.8, when: 'shield' });
  const cape = b.g([0, 1.45, -0.48], null, up);
  b.a(cape, 'stride', { ax: 'x', amp: 0.1, r: 1, ph: 1 });
  b.p('box', sunny ? 0xc8462a : 0x2a3a7a, [0, -0.85, 0], [1.1, 1.75, 0.05], [6, 0, 0], { parent: cape });
  b.p('box', ACC, [0, -1.72, 0.01], [1.12, 0.1, 0.06], null, { parent: cape, shadow: false });
  orbiters(b, g, [0, 2.2, 0], 6, 1.7, (p, pos) => b.p(sunny ? 'star4' : 'oct', LIGHT, pos, sunny ? 0.16 : 0.12, null, { parent: p, glow: 2.4 }), { sp: sunny ? 0.6 : -0.6, bob: 0.2 });
}
M.dawnwarden = (b) => warden(b, SAND, GOLD, 0xffd27a, true);
M.duskwarden = (b) => warden(b, 0x6a6a80, LAPIS, 0x9fd8ff, false);

// The Hollow Pharaoh: a floating mummified king in a golden death mask, holding crook and flail.
// Raises the crook to call the dead, lifts a cursed ankh to blight towers.
M.pharaoh = (b) => {
  const g = b.g([0, 0.45, 0]);
  b.a(g, 'bob', { amp: 0.15, sp: 1.0 });
  const bod = b.g([0, 0, 0], null, g);
  b.a(bod, 'wobble', { amp: 0.03, sp: 0.8 });
  b.p('cone', BANDAGE, [0, 0.8, 0], [1.0, 1.7, 0.85], [180, 0, 0], { parent: bod });
  for (let k = 0; k < 6; k++) b.p('box', 0xcfc2a2, [0, 0.2 + k * 0.22, 0.25 - k * 0.025], [0.75 - k * 0.04, 0.05, 0.05], [0, 0, k % 2 ? 8 : -8], { parent: bod, shadow: false });
  for (let k = 0; k < 4; k++) {
    const tr = b.g([Math.cos(k * 1.57) * 0.12, -0.05, Math.sin(k * 1.57) * 0.1], null, bod);
    b.a(tr, 'swing', { ax: k % 2 ? 'x' : 'z', amp: 0.3, sp: 1.6, ph: k });
    b.p('box', 0xcfc2a2, [0, -0.3, 0], [0.08, 0.6, 0.02], null, { parent: tr, shadow: false });
  }
  const up = b.g([0, 1.6, 0], null, bod);
  b.a(up, 'act', { ax: 'x', amp: -0.25, when: 'summon|curse' });
  b.p('box', GOLD, [0, 0.0, 0.2], [0.85, 0.5, 0.1], [-10, 0, 0], { parent: up, gloss: true });
  for (let k = 0; k < 3; k++) b.p('torus', k % 2 ? LAPIS : GOLD, [0, 0.05 - k * 0.1, 0], [0.9 - k * 0.08, 0.6, 0.7], [90, 0, 0], { parent: up, shadow: false });
  const head = b.g([0, 0.6, 0.05], null, up);
  b.a(head, 'glance', { ax: 'y', amp: 0.3, sp: 0.35 });
  b.a(head, 'act', { ax: 'x', amp: -0.35, when: 'summon|curse' });
  // nemes headdress
  b.p('cone', GOLD, [0, 0.1, -0.12], [0.85, 0.8, 0.6], null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) b.p('box', k % 2 ? LAPIS : GOLD, [sd * 0.36, 0.05 - k * 0.17, 0.0], [0.14, 0.16, 0.35], [0, 0, sd * 8], { parent: head, gloss: true });
  b.p('sphere', GOLD, [0, 0, 0.18], [0.5, 0.58, 0.22], null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) b.p('box', LAPIS, [sd * 0.11, 0.07, 0.3], [0.14, 0.04, 0.03], [0, 0, sd * 8], { parent: head, shadow: false });
  glowEyes(b, head, { pos: [0, 0.03, 0.3], col: JADE, s: 0.7, sep: 0.11, geo: 'sphere', size: [0.07, 0.05, 0.03] });
  b.p('box', LAPIS, [0, -0.25, 0.28], [0.08, 0.22, 0.04], null, { parent: head, gloss: true });
  b.p('cone', GOLD, [0, 0.42, 0.25], [0.08, 0.2, 0.08], [10, 0, 0], { parent: head, glow: 1.4 });
  // crook (summon) and flail
  const C = arm(b, up, [0.48, 0.1, 0.1], { sd: 1, len: 0.85, th: 0.15, col: BANDAGE, fistCol: BANDAGE, rot: [-50, 0, 15], swing: 0.05, act: [{ ax: 'x', amp: -1.3, when: 'summon' }] });
  const ck = grip(b, C.hand, 68, 0.15);
  b.p('cyl8', GOLD, [0, 0.4, 0], [0.06, 1.4, 0.06], null, { parent: ck, gloss: true });
  for (let k = 0; k < 4; k++) b.p('box', LAPIS, [0, 0.05 + k * 0.3, 0], [0.08, 0.06, 0.08], null, { parent: ck, shadow: false });
  b.p('arc', GOLD, [0.15, 1.12, 0], [0.32, 0.32, 1.2], [0, 0, 0], { parent: ck, gloss: true });
  const F = arm(b, up, [-0.48, 0.1, 0.1], { sd: -1, len: 0.85, th: 0.15, col: BANDAGE, fistCol: BANDAGE, rot: [-50, 0, -15], swing: 0.05, act: [{ ax: 'x', amp: -1.5, when: 'curse' }] });
  const fh = grip(b, F.hand, 68, 0.15);
  b.p('cyl8', GOLD, [0, 0.25, 0], [0.06, 0.6, 0.06], null, { parent: fh, gloss: true });
  for (let k = -1; k <= 1; k++) {
    const st = b.g([0, 0.55, 0], [0, 0, k * 25], fh);
    b.a(st, 'swing', { ax: 'z', amp: 0.3, sp: 3, ph: k });
    for (let j = 0; j < 3; j++) b.p('sphere', j % 2 ? LAPIS : GOLD, [0, 0.1 + j * 0.12, 0], 0.08, null, { parent: st, shadow: false });
  }
  // cursed ankh floating overhead
  const ankh = b.g([0, 1.55, 0], null, up);
  b.a(ankh, 'spin', { sp: 0.8 });
  b.a(ankh, 'act', { prop: 'scale', amp: 0.8, when: 'curse' });
  b.p('torus', 0x8a3cff, [0, 0.25, 0], [0.28, 0.36, 1.3], null, { parent: ankh, glow: 2 });
  b.p('box', 0x8a3cff, [0, -0.15, 0], [0.08, 0.45, 0.06], null, { parent: ankh, glow: 2 });
  b.p('box', 0x8a3cff, [0, 0.05, 0], [0.38, 0.07, 0.06], null, { parent: ankh, glow: 2 });
  const circle = b.p('ring', JADE, [0, -0.42, 0], 2.3, null, { parent: g, glow: 1.4, shadow: false });
  b.a(circle, 'act', { prop: 'scale', amp: 0.8, when: 'summon' });
  orbiters(b, g, [0, 1.2, 0], 4, 1.2, (p, pos, a) => {
    b.p('cone', SAND, pos, [0.2, 0.45, 0.2], [180, a * R2D, 0], { parent: p });
    b.p('sphere', JADE, [pos[0], pos[1] + 0.3, pos[2]], 0.08, null, { parent: p, glow: 2.4, shadow: false });
  }, { sp: 0.5 });
};

// ================================================================ FINAL BOSS
// Aeon, the Sunken Colossus: a drowned titan with a ruined temple on its back, coral and
// barnacles on its stone hide, waterfalls pouring off its shoulders, chains on its wrists and a
// great jade eye. Its slams shake the ground, it curses with the eye and calls up pillars.
// Phase 2 sheds its armour and jade fire bursts from every crack.
M.aeon = (b) => {
  const ST = 0x8f9a94, ST2 = 0x6f7a76, ST3 = 0x55605c, CORAL = 0xff8a7a, CORAL2 = 0xffb0a0, WATER = 0x6fc8ff, KELP = 0x3f8a5a, BARN = 0xd8d0c0;
  const g = b.g();
  b.a(g, 'walkBob', { amp: 0.07 });
  for (const sd of [-1, 1]) {
    const L = leg(b, g, [sd * 0.62, 1.25, 0], { len: 1.25, th: 0.56, col: ST2, ph: sd > 0 ? 0 : Math.PI, amp: 0.32, geo: 'dod', flat: true, jointCol: JADE, foot: false });
    b.p('box', ST3, [0, -0.58, 0.15], [0.95, 0.32, 1.15], null, { parent: L.knee, flat: true });
    b.p('ico1', KELP, [0.15, -0.15, 0.2], [0.35, 0.5, 0.2], null, { parent: L.knee, flat: true, shadow: false });
    around(3, (a) => b.p('cone', BARN, [Math.cos(a) * 0.25, -0.2 + Math.sin(a) * 0.2, 0.28], [0.1, 0.12, 0.1], [90, 0, 0], { parent: L.hip, shadow: false }));
  }
  const up = b.g([0, 1.25, 0], null, g);
  b.a(up, 'stride', { ax: 'z', amp: 0.045, r: 1 });
  b.a(up, 'act', { ax: 'x', amp: -0.25, when: 'stomp|roar|summon' });
  b.a(up, 'hit', { ax: 'x', amp: -0.05 });
  b.p('dod', ST2, [0, 0.2, 0], [1.4, 0.7, 1.1], null, { parent: up, flat: true });
  const torso = b.g([0, 1.25, 0], [8, 0, 0], up);
  b.a(torso, 'breathe', { amp: 0.03, sp: 1.0 });
  b.p('dod', ST, [0, 0, 0], [2.1, 1.75, 1.45], null, { parent: torso, flat: true });
  // carved chest relief + the great jade eye
  b.p('box', ST2, [0, 0.1, 0.62], [1.2, 1.1, 0.12], null, { parent: torso, flat: true });
  b.p('arc', GOLD, [0, 0.35, 0.69], [0.8, 0.8, 1.2], null, { parent: torso, gloss: true });
  const eye = b.g([0, 0.15, 0.7], null, torso);
  b.p('sphere', 0x1a2a2a, [0, 0, 0], [0.62, 0.42, 0.12], null, { parent: eye });
  const iris = b.g([0, 0, 0.05], null, eye);
  b.a(iris, 'glance', { ax: 'x', amp: 0.12, sp: 0.5, prop: 'pos' });
  core(b, iris, [0, 0, 0], JADE, [0.36, 0.36, 0.06], { sp: 1.5, glow: 2.6 });
  b.p('sphere', 0x0a1414, [0, 0, 0.03], [0.1, 0.26, 0.04], null, { parent: iris, shadow: false });
  const lid = b.g([0, 0, 0.02], null, eye);
  b.a(lid, 'blink', { r: 6 });
  b.a(iris, 'act', { prop: 'scale', amp: 0.6, when: 'curse' });
  // phase-1 armour plates (shed in phase 2) and jade fire cracks (phase 2)
  const armour = b.g([0, 0, 0], null, torso);
  b.a(armour, 'p2', { amp: -1 });
  for (const sd of [-1, 1]) {
    b.p('box', ST3, [sd * 0.85, 0.2, 0.5], [0.45, 1.3, 0.2], [0, sd * 20, 0], { parent: armour, flat: true });
    b.p('box', GOLD, [sd * 0.85, 0.75, 0.6], [0.4, 0.08, 0.05], [0, sd * 20, 0], { parent: armour, shadow: false });
  }
  const fire = b.g([0, 0, 0], null, torso);
  b.a(fire, 'p2', { amp: 1 });
  for (const [x, y, rz, l] of [[0.8, 0.3, 25, 0.8], [-0.8, 0.2, -25, 0.8], [0.5, -0.5, 60, 0.6], [-0.5, -0.55, -60, 0.6], [0.3, 0.75, 10, 0.5], [-0.3, 0.75, -10, 0.5]]) b.p('box', JADE, [x, y, 0.66], [0.07, l, 0.04], [0, 0, rz], { parent: fire, glow: 3, shadow: false });
  orbiters(b, fire, [0, 0, 0], 6, 1.5, (p, pos) => b.p('oct', JADE, pos, [0.14, 0.4, 0.14], null, { parent: p, glow: 2.4 }), { sp: 2 });
  // coral, barnacles and kelp on the hide
  for (const [x, y, z, s] of [[0.75, 0.6, 0.35, 1], [-0.85, -0.3, 0.4, 0.8], [0.6, -0.55, -0.45, 0.9], [-0.5, 0.7, -0.5, 1.1]]) {
    const c = b.g([x, y, z], null, torso);
    for (let k = 0; k < 3; k++) b.p('cyl8', k % 2 ? CORAL2 : CORAL, [(k - 1) * 0.1 * s, 0.12 * s, 0], [0.06 * s, 0.32 * s, 0.06 * s], [0, 0, (k - 1) * 28], { parent: c, shadow: false });
    b.p('sphere', CORAL2, [0, 0.3 * s, 0], 0.08 * s, null, { parent: c, glow: 1.2, shadow: false });
  }
  around(8, (a, i) => b.p('cone', BARN, [Math.cos(a) * 0.9, -0.4 + (i % 3) * 0.35, Math.sin(a) * 0.62], [0.12, 0.14, 0.12], [Math.sin(a) * 80, 0, -Math.cos(a) * 80], { parent: torso, shadow: false }), 0.3);
  for (let k = 0; k < 4; k++) {
    const kp = b.g([-0.8 + k * 0.5, -0.75, 0.55 - (k % 2) * 0.3], null, torso);
    b.a(kp, 'swing', { ax: 'x', amp: 0.2, sp: 1.4, ph: k });
    b.p('box', KELP, [0, -0.35, 0], [0.12, 0.7, 0.03], null, { parent: kp, shadow: false });
  }
  // shoulders: broken columns with waterfalls pouring off
  for (const sd of [-1, 1]) {
    const sh = b.g([sd * 1.3, 0.75, 0], null, torso);
    b.a(sh, 'float', { amp: 0.03, sp: 1.1 });
    b.p('dod', ST2, [0, 0, 0], [1.05, 0.8, 1.0], null, { parent: sh, flat: true });
    b.p('cyl', ST, [sd * 0.1, 0.65, 0], [0.4, 0.9, 0.4], [0, 0, sd * 8], { parent: sh });
    b.p('cyl8', ST, [sd * 0.18, 1.12, 0], [0.42, 0.2, 0.42], [0, 0, sd * 20], { parent: sh, flat: true });
    const fall = b.g([sd * 0.4, -0.1, 0.1], null, sh);
    b.a(fall, 'pulse', { amp: 0.08, sp: 5 });
    b.p('box', WATER, [0, -0.6, 0], [0.32, 1.2, 0.1], null, { parent: fall, glow: 1.3, opacity: 0.6, shadow: false });
    for (let k = 0; k < 3; k++) {
      const dr = b.p('sphere', 0xbfe8ff, [0, -0.3 - k * 0.4, 0.08], 0.1, null, { parent: fall, glow: 1.6, shadow: false });
      b.a(dr, 'hop', { amp: -0.4, r: 0.9, dur: 0.85, ph: k * 0.3 });
    }
  }
  // arms: colossal stone limbs with broken chains
  const arms = [-1, 1].map((sd) => arm(b, torso, [sd * 1.35, 0.35, 0], {
    sd, len: 1.9, th: 0.5, col: ST2, foreCol: ST, fistCol: ST3, geo: 'dod', flat: true, spread: 14, elbow: 22, fistK: 2.1,
    act: [{ ax: 'z', amp: sd * 2.2, when: 'stomp' }, { ax: 'x', amp: -1.5, when: 'summon|roar' }],
  }));
  arms.forEach((A, i) => {
    ring(b, GOLD, [0, -0.85, 0], 0.32, A.sw, { thin: true, th: 3.3 });
    const ch = chain(b, A.el, [0, -0.6, 0.2], { n: 5, step: [0, -0.16, 0.05], d: 0.16, taper: 1, col: 0x6a6a70, ax: 'x', amp: 0.35, sp: 1.8, ph: i, geo: 'torus' });
    b.p('ico1', KELP, [0, 0.2, 0.25], [0.4, 0.25, 0.2], null, { parent: A.el, flat: true, shadow: false });
  });
  // head: a weathered stone face crowned with broken pillars
  const head = b.g([0, 1.35, 0.15], null, torso);
  b.a(head, 'glance', { ax: 'y', amp: 0.25, sp: 0.25 });
  b.a(head, 'act', { ax: 'x', amp: -0.45, when: 'stomp|roar|curse' });
  b.p('box', ST, [0, 0, 0], [0.95, 0.85, 0.8], null, { parent: head, flat: true });
  b.p('box', ST2, [0, 0.18, 0.41], [0.85, 0.12, 0.06], null, { parent: head, flat: true });
  glowEyes(b, head, { pos: [0, 0.02, 0.42], col: JADE, s: 1.3, sep: 0.13 });
  b.p('box', 0x1a2424, [0, -0.25, 0.41], [0.42, 0.08, 0.04], null, { parent: head, shadow: false });
  b.p('box', ST2, [0, -0.5, 0.2], [0.7, 0.2, 0.5], null, { parent: head, flat: true });
  const crown = b.g([0, 0.5, 0], null, head);
  b.a(crown, 'p2spin', { sp: 0.15, r: 6 });
  around(7, (a, i) => {
    const h = 0.35 + (i % 3) * 0.2;
    b.p('cyl', i % 2 ? ST : 0xc4bdae, [Math.cos(a) * 0.48, h / 2, Math.sin(a) * 0.48], [0.18, h, 0.18], [Math.sin(a) * 10, 0, -Math.cos(a) * 10], { parent: crown });
    b.p('box', GOLD, [Math.cos(a) * 0.48, h + 0.03, Math.sin(a) * 0.48], [0.22, 0.06, 0.22], null, { parent: crown, shadow: false });
  });
  // the ruined temple riding on its back
  const tmp = b.g([0, 1.0, -0.85], [-10, 0, 0], torso);
  b.a(tmp, 'stride', { ax: 'z', amp: 0.05, r: 1, ph: 0.5 });
  b.p('box', 0xc4bdae, [0, 0, 0], [1.6, 0.15, 1.0], null, { parent: tmp, flat: true });
  for (const [x, z, h] of [[-0.62, 0.35, 0.9], [-0.2, 0.35, 0.9], [0.2, 0.35, 0.55], [0.62, 0.35, 0.9], [-0.62, -0.35, 0.9], [0.62, -0.35, 0.7]]) {
    b.p('cyl', 0xd8d0c0, [x, h / 2, z], [0.16, h, 0.16], null, { parent: tmp });
  }
  b.p('box', 0xc4bdae, [-0.2, 0.95, 0], [1.25, 0.12, 0.95], [0, 0, -6], { parent: tmp, flat: true });
  b.p('tri', 0xd8d0c0, [-0.25, 1.15, 0], [1.1, 0.35, 0.9], [90, 0, -6], { parent: tmp, flat: true });
  b.p('ico1', KELP, [0.5, 0.15, -0.2], [0.5, 0.3, 0.4], null, { parent: tmp, flat: true, shadow: false });
  core(b, tmp, [-0.2, 0.5, 0], JADE, [0.18, 0.3, 0.18], { geo: 'oct', sp: 2 });
  // drifting bubbles, sand motes and the phase-2 pillar halo
  orbiters(b, g, [0, 2.6, 0], 8, 2.6, (p, pos) => b.p('sphere', 0xbfe8ff, pos, 0.14, null, { parent: p, glow: 1.4, opacity: 0.7 }), { sp: 0.4, bob: 0.4 });
  const rocks = orbiters(b, g, [0, 3.2, 0], 6, 3.0, (p, pos, a) => b.p('cyl', ST, pos, [0.25, 0.9, 0.25], [a * 30, 0, 40], { parent: p }), { sp: 0.9, bob: 0.3 });
  b.a(rocks, 'p2', { amp: 1 });
};
