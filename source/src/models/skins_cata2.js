// Catastrophic skins for the remaining 29 towers (1.5.7). Same rules as the first ten: a completely different
// tower with its own animations that keeps the gameplay hooks (yaw, muzzles, noAim) and still grows with
// upgrades. Every one is wrapped with the Catastrophic sigil (20% bigger, spinning ground sigil, orbiting shards).
// Builders get (b, s, L): s = upgrade stage 0..3 (scaled to the tower's own level count), L = visual level.
import { around, ring, muzzleAt, orbMan, basePlat, baseMech, baseRune, baseWood, goldTrim } from './kit.js';
import { CATA, addSigil } from './skins_cata.js';
import { TOWER_MAP } from '../data/towers.js';

const R2D = 180 / Math.PI;
const GOLD = 0xffcf4a;
const M = {};

// local +x points outward at angle a
const radial = (b, par, a, r, y) => b.g([Math.cos(a) * r, y, Math.sin(a) * r], [0, -a * R2D, 0], par);
// a group on an ellipsoid surface whose local +y points along the surface direction (inc from up, az around)
function surf(b, par, c, rad, inc, az) {
  const d = [Math.sin(inc) * Math.cos(az), Math.cos(inc), Math.sin(inc) * Math.sin(az)];
  return b.g([c[0] + d[0] * rad[0], c[1] + d[1] * rad[1], c[2] + d[2] * rad[2]], [0, -az * R2D, -inc * R2D], par);
}
function puffs(b, par, pos, n, col = 0xf2f2ee, op = 0.5, step = 0.32) {
  for (let i = 0; i < n; i++) {
    const p = b.p('sphere', col, [pos[0], pos[1] + i * step, pos[2]], 0.2 + i * 0.07, null, { parent: par, opacity: Math.max(0.15, op - i * 0.08), soft: true });
    b.a(p, 'float', { amp: 0.15, sp: 1.3, ph: i * 1.3 });
  }
}
function flame(b, par, pos, sc, col = 0xff9a2a, ph = 0) {
  const f = b.p('cone', col, pos, [sc, sc * 1.8, sc], null, { parent: par, glow: 2.8 });
  b.a(f, 'pulse', { amp: 0.25, sp: 9, ph });
  return f;
}
function orbit(b, n, r, y, make, o = {}) {
  for (let i = 0; i < n; i++) {
    const g = b.g([0, y + (i % 2) * (o.dy ?? 0.4), 0], null, o.par);
    b.a(g, 'orbit', { r: r + (o.dr ? (i % 3) * o.dr : 0), sp: o.sp ?? 0.8, ph: (i / n) * Math.PI * 2, amp: o.amp ?? 0.2 });
    make(g, i);
  }
}
// A simple eye facing +z: white, iris, pupil, glint.
function eyeball(b, par, pos, r, iris, o = {}) {
  const e = b.g(pos, null, par);
  if (o.blink !== false) b.a(e, 'blink', { r: o.r ?? 4.5 });
  b.p('sphere', o.white ?? 0xffffff, [0, 0, 0], r * 2, null, { parent: e, gloss: true, glow: o.glowWhite ?? 0 });
  b.p('sphere', iris, [0, 0, r * 0.62], [r * 1.2, r * 1.2, r * 0.5], null, { parent: e, glow: o.irisGlow ?? 1.4 });
  b.p('sphere', 0x050508, [0, 0, r * 0.8], [r * 0.55, o.slit ? r * 1.1 : r * 0.55, r * 0.3], null, { parent: e });
  b.p('sphere', 0xffffff, [r * 0.3, r * 0.3, r * 0.9], r * 0.18, null, { parent: e, glow: 2 });
  return e;
}

// ================================================================ SHARD HALO: Rose Window
M.halo = (b, s, L) => {
  const y = baseRune(b, 0xff6a9a, 1.1, L);
  const ST = 0xd8d0c0, ST2 = 0xbfb6a6;
  b.p('cyl8', ST2, [0, y + 0.3, 0], [0.9, 0.6, 0.9], null, { flat: true });
  b.p('cyl8', ST, [0, y + 0.66, 0], [1.15, 0.12, 1.15], null, { flat: true });
  around(6, (a, i) => {
    const x = Math.cos(a) * 1.0, z = Math.sin(a) * 1.0;
    b.p('cyl', 0xf4efe2, [x, y + 0.2 + (i % 2) * 0.06, z], [0.12, 0.4 + (i % 2) * 0.12, 0.12]);
    flame(b, null, [x, y + 0.5 + (i % 2) * 0.12, z], 0.08, 0xffc04a, i);
  });
  const COLS = [0xd8344a, 0x2a6ae0, 0x2fb86a, 0xffb020, 0x9a4ae0, 0x20c8d8];
  const yaw = b.g([0, y + 2.0, 0]);
  const win = b.g([0, 0, 0], null, yaw);
  b.a(win, 'float', { amp: 0.07, sp: 0.9 });
  b.p('torus', ST, [0, 0, 0], [2.5, 2.5, 2.6], null, { parent: win, gloss: true });
  b.p('torus', ST2, [0, 0, 0], [1.05, 1.05, 1.8], null, { parent: win, gloss: true });
  const n = s >= 2 ? 12 : 8;
  const muzzles = [];
  around(n, (a, i) => {
    b.p('box', 0x2a2630, [Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0], [0.62, 0.05, 0.08], [0, 0, a * R2D], { parent: win });
    const pa = a + Math.PI / n;
    b.p('box', COLS[i % COLS.length], [Math.cos(pa) * 0.82, Math.sin(pa) * 0.82, 0], [0.58, ((Math.PI * 2 * 0.82) / n) * 0.88, 0.04], [0, 0, pa * R2D], { parent: win, glow: 1.3, opacity: 0.9 });
    if (i < 5) muzzles.push(muzzleAt(win, [Math.cos(pa) * 0.82, Math.sin(pa) * 0.82, 0.12]));
  });
  b.p('cyl', GOLD, [0, 0, 0], [0.6, 0.08, 0.6], [90, 0, 0], { parent: win, gloss: true });
  const ros = b.g([0, 0, 0.06], null, win);
  b.a(ros, 'spin', { ax: 'z', sp: 0.8 });
  around(6, (a, i) => b.p('leaf', COLS[i], [Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0], [0.16, 0.28, 1], [0, 0, a * R2D - 90], { parent: ros, glow: 1.8 }));
  b.p('sphere', 0xfff6d8, [0, 0, 0.04], 0.1, null, { parent: ros, glow: 3 });
  if (s >= 1) around(12, (a, i) => {
    b.p('cyl', COLS[(i + 2) % COLS.length], [Math.cos(a) * 1.52, Math.sin(a) * 1.52, 0], [0.32, 0.05, 0.32], [90, 0, 0], { parent: win, glow: 1.3, opacity: 0.9 });
    b.p('torusThin', ST, [Math.cos(a) * 1.52, Math.sin(a) * 1.52, 0], [0.38, 0.38, 5], null, { parent: win, gloss: true });
  });
  if (s >= 2) {
    b.p('arc', ST, [0, 0.1, -0.1], [3.9, 4.1, 5], null, { parent: win, gloss: true });
    for (const sd of [-1, 1]) {
      b.p('box', ST, [sd * 1.95, -0.6, -0.1], [0.2, 1.4, 0.2], null, { parent: win, gloss: true });
      b.p('cone6', ST2, [sd * 1.95, -1.4, -0.1], [0.26, 0.3, 0.26], [180, 0, 0], { parent: win, flat: true });
    }
    b.p('cone6', ST2, [0, 2.32, -0.1], [0.3, 0.5, 0.3], null, { parent: win, flat: true });
    b.p('sphere', GOLD, [0, 2.62, -0.1], 0.12, null, { parent: win, gloss: true });
  }
  if (s >= 3) {
    const rays = b.g([0, 0, -0.2], null, win);
    b.a(rays, 'spin', { ax: 'z', sp: -0.3 });
    around(18, (a, i) => b.p('blade', COLS[i % COLS.length], [Math.cos(a) * 2.25, Math.sin(a) * 2.25, 0], [0.1, 0.55, 0.03], [0, 0, a * R2D - 90], { parent: rays, glow: 2 }));
    goldTrim(b, y + 0.02, 1.1);
  }
  orbit(b, 4 + s, 1.9, y + 1.2, (g, i) => {
    const sh = b.p('oct', COLS[i % COLS.length], [0, 0, 0], [0.16, 0.36, 0.16], null, { parent: g, glow: 1.8, opacity: 0.85 });
    b.a(sh, 'spin', { sp: 2 });
  }, { sp: 0.6, dy: 0.9 });
  around(6, (a, i) => b.p('disc', COLS[i], [Math.cos(a) * 0.55, y + 0.02, Math.sin(a) * 0.55 + 0.3], [0.7, 1, 0.7], null, { glow: 1.2, opacity: 0.3 }));
  return { yaw, muzzles };
};

// ================================================================ MORTAR DOME: Pocket Volcano
M.mortar = (b, s, L) => {
  b.p('cyl8', 0x2a2226, [0, 0.12, 0], [2.7, 0.24, 2.7], null, { flat: true });
  around(9, (a, i) => b.p('dod', i % 2 ? 0x3a3034 : 0x241c20, [Math.cos(a) * 1.2, 0.3, Math.sin(a) * 1.2], 0.32 + (i % 3) * 0.1, null, { flat: true }), 0.2);
  around(6, (a) => b.p('box', 0xff5a14, [Math.cos(a) * 1.0, 0.25, Math.sin(a) * 1.0], [0.5, 0.02, 0.07], [0, -a * R2D, 0], { glow: 2.2 }), 0.5);
  const yaw = b.g([0, 0.24, 0]);
  const v = b.g([0, 0, 0], null, yaw);
  const R1 = 0x3a2a26, R2 = 0x2a2024, R3 = 0x4a3630;
  b.p('frustum', R1, [0, 0.45, 0], [2.5, 0.9, 2.5], null, { parent: v, flat: true });
  b.p('frustum', R3, [0, 1.3, 0], [1.6, 0.8, 1.6], null, { parent: v, flat: true });
  b.p('frustum', R2, [0, 2.0, 0], [1.02, 0.6, 1.02], null, { parent: v, flat: true });
  b.p('torus', R2, [0, 2.3, 0], [0.66, 0.66, 3], [90, 0, 0], { parent: v, flat: true });
  const pool = b.p('cyl', 0xff7a1a, [0, 2.27, 0], [0.56, 0.04, 0.56], null, { parent: v, glow: 2.6 });
  b.a(pool, 'pulse', { amp: 0.08, sp: 3 });
  const blob = b.p('sphere', 0xffb347, [0, 2.32, 0], [0.4, 0.22, 0.4], null, { parent: v, glow: 2.8 });
  b.a(blob, 'firePulse', { amp: 1.2 });
  // lava rivers down the slopes
  for (const a of [0.4, 2.3, 4.3]) {
    for (const [r, yy, len, tilt] of [[1.0, 0.45, 0.9, 25], [0.64, 1.3, 0.8, 18], [0.4, 1.95, 0.55, 18]]) {
      const g = radial(b, v, a, r, yy);
      b.p('box', 0xff5a14, [0.02, 0, 0], [0.05, len, 0.16], [0, 0, tilt], { parent: g, glow: 2.4 });
    }
  }
  puffs(b, v, [0, 2.8, 0], 4, 0x4a4048, 0.6, 0.4);
  if (s >= 1) for (const a of [1.3, 3.6]) {
    const g = radial(b, v, a, 0.95, 0.75);
    b.p('cyl', R2, [0.1, 0.12, 0], [0.24, 0.3, 0.24], null, { parent: g, flat: true });
    flame(b, g, [0.1, 0.36, 0], 0.12, 0xff7a1a, a);
    puffs(b, g, [0.1, 0.65, 0], 2, 0x5a5058, 0.45);
  }
  if (s >= 2) {
    const ash = b.g([0, 4.0, 0], null, v);
    b.a(ash, 'bob', { amp: 0.1, sp: 0.8 });
    for (let i = 0; i < 6; i++) b.p('sphere', i % 2 ? 0x3a3238 : 0x4a4248, [Math.cos(i) * 0.6, Math.sin(i * 2) * 0.12, Math.sin(i) * 0.45], 0.55 + (i % 3) * 0.12, null, { parent: ash, soft: true });
    for (let i = 0; i < 3; i++) {
      const bo = b.g([Math.cos(i * 2.1) * 0.5, -0.45, Math.sin(i * 2.1) * 0.4], null, ash);
      b.a(bo, 'pulse', { amp: 0.8, sp: 6 + i, ph: i });
      for (let k = 0; k < 2; k++) b.p('blade', 0xfff2a0, [k ? 0.08 : -0.08, -k * 0.4, 0], [0.07, 0.45, 0.07], [0, 0, k ? 25 : -25], { parent: bo, glow: 3 });
    }
  }
  if (s >= 3) around(7, (a) => {
    const g = radial(b, null, a, 1.3, 0.25);
    b.p('oct', 0x1a0e18, [0, 0.35, 0], [0.22, 0.8, 0.22], [0, 0, -15], { parent: g, gloss: true });
  }, 0.1);
  orbit(b, 3, 1.5, 3.2, (g) => {
    b.p('dod', 0x2a2024, [0, 0, 0], 0.22, null, { parent: g, flat: true });
    b.p('sphere', 0xff7a1a, [0, 0, 0], 0.16, null, { parent: g, glow: 2.6 });
  }, { sp: 1.1, dy: 0.5, amp: 0.4 });
  return { yaw, muzzles: [muzzleAt(v, [0, 2.45, 0])] };
};

// ================================================================ VOLT JELLY: Tesla Spire
M.volt = (b, s, L) => {
  const y = baseMech(b, 0x7fd8ff, 1.15, L);
  const COP = 0xc87a3a, CHR = 0xd8dde4, DK = 0x24262b;
  b.p('cyl', DK, [0, y + 0.2, 0], [1.1, 0.4, 1.1], null, { gloss: true });
  b.p('cyl', 0x3a3d44, [0, y + 1.3, 0], [0.34, 2.2, 0.34], null, { gloss: true });
  for (let i = 0; i < 14; i++) b.p('torusThin', COP, [0, y + 0.5 + i * 0.13, 0], [0.5, 0.5, 6], [90, 0, 0], { gloss: true });
  for (let i = 0; i < 3; i++) b.p('cyl', 0xf4efe2, [0, y + 2.45 + i * 0.12, 0], [0.42 - i * 0.06, 0.06, 0.42 - i * 0.06], null, { gloss: true });
  if (s >= 1) b.p('torusFat', CHR, [0, y + 2.25, 0], [0.9, 0.9, 1.6], [90, 0, 0], { gloss: true });
  const yaw = b.g([0, y + 2.95, 0]);
  b.p('torusFat', CHR, [0, 0, 0], [1.5, 1.5, 2.2], [90, 0, 0], { parent: yaw, gloss: true });
  b.p('cyl', 0x3a3d44, [0, 0.2, 0], [0.16, 0.4, 0.16], null, { parent: yaw });
  const pl = b.p('sphere', 0xb8e8ff, [0, 0.6, 0], 0.44, null, { parent: yaw, glow: 2.6 });
  b.a(pl, 'pulse', { amp: 0.08, sp: 6 });
  const sh = b.p('ico1', 0x7fd8ff, [0, 0.6, 0], 0.66, null, { parent: yaw, glow: 1.2, opacity: 0.4 });
  b.a(sh, 'pulse', { amp: 0.12, sp: 4 });
  for (let i = 0; i < 6; i++) {
    const arc = b.g([0, 0, 0], [0, i * 60, 0], yaw);
    b.a(arc, 'spin', { sp: (i % 2 ? -1 : 1) * (3 + i * 0.6) });
    const bo = b.p('blade', 0xe8f8ff, [0.78, 0.18, 0], [0.07, 0.42, 0.07], [0, 0, -30 + i * 9], { parent: arc, glow: 3 });
    b.a(bo, 'pulse', { amp: 0.7, sp: 11 + i, ph: i });
  }
  around(3, (a, i) => {
    const x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05;
    b.p('cyl8', DK, [x, y + 0.8, z], [0.08, 1.6, 0.08], null, { gloss: true });
    b.p('sphere', COP, [x, y + 1.66, z], 0.14, null, { gloss: true });
    const sp = b.p('ico1', 0xb8e8ff, [x, y + 1.66, z], 0.24, null, { glow: 2.4, opacity: 0.6 });
    b.a(sp, 'pulse', { amp: 0.6, sp: 8, ph: i });
    const bolt = b.g([x * 0.55, y + 2.0, z * 0.55], [0, -a * R2D, 0]);
    b.a(bolt, 'pulse', { amp: 0.9, sp: 6 + i, ph: i * 2 });
    b.p('blade', 0xe8f8ff, [0, 0, 0], [0.06, 0.9, 0.06], [0, 0, 55], { parent: bolt, glow: 3 });
  }, Math.PI / 6);
  if (s >= 2) for (let i = 0; i < 3; i++) b.p('torusThin', DK, [0, y + 0.06, 0], [1.4 + i * 0.35, 1.4 + i * 0.35, 5], [90, 0, 0]);
  if (s >= 2) orbit(b, 3, 1.4, y + 2.4, (g) => b.p('sphere', 0xb8e8ff, [0, 0, 0], 0.13, null, { parent: g, glow: 3 }), { sp: 2.2, amp: 0.4 });
  if (s >= 3) for (let i = 0; i < 2; i++) {
    const r = b.g([0, y + 2.95, 0], [i ? 70 : -60, i * 50, 0]);
    b.a(r, 'spin', { ax: 'z', sp: i ? 1.5 : -1.2 });
    ring(b, 0x7fd8ff, [0, 0, 0], 1.25 + i * 0.2, r, { thin: true, th: 2.5, glow: 2.2, rot: [0, 0, 0] });
  }
  return { yaw, muzzles: [muzzleAt(yaw, [0, 0.6, 0])] };
};

// ================================================================ BULWARK GOLEM: Iron Sumo
M.golem = (b, s, L) => {
  b.p('box', 0xc8a070, [0, 0.2, 0], [2.7, 0.4, 2.7], null, { flat: true });
  b.p('box', 0xd8b484, [0, 0.42, 0], [2.4, 0.05, 2.4], null, { flat: true });
  b.p('torusFat', 0xd8c890, [0, 0.47, 0], [2.0, 2.0, 1.2], [90, 0, 0]);
  [0x1a1a1a, 0xd8344a, 0xf4efe2, 0x2a6ae0].forEach((c, i) => {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    b.p('cyl8', 0x6a4a2a, [Math.cos(a) * 1.55, 0.9, Math.sin(a) * 1.55], [0.08, 1.0, 0.08]);
    const t = b.p('sphere', c, [Math.cos(a) * 1.55, 1.45, Math.sin(a) * 1.55], [0.26, 0.4, 0.26], null, { gloss: true });
    b.a(t, 'swing', { ax: 'z', amp: 0.12, sp: 1.2, ph: i });
  });
  const STL = 0x8a9098, BR = 0xc89a4a, DK = 0x3a3d44;
  const yaw = b.g([0, 0.45, 0]);
  for (const sd of [-1, 1]) {
    const lg = b.g([sd * 0.55, 0, 0], null, yaw);
    if (sd > 0) b.a(lg, 'fidget', { ax: 'y', prop: 'pos', amp: 0.4, r: 3.4, dur: 0.9 });
    b.p('cyl', DK, [sd * 0.05, 0.42, 0], [0.42, 0.66, 0.42], [0, 0, sd * 10], { parent: lg, gloss: true });
    b.p('sphere', STL, [sd * 0.06, 0.82, 0], 0.5, null, { parent: lg, gloss: true });
    b.p('box', DK, [0, 0.08, 0.08], [0.5, 0.16, 0.62], null, { parent: lg, gloss: true });
  }
  const up = b.g([0, 0, 0], null, yaw);
  b.a(up, 'recoil', { ax: 'y', amp: 0.2 });
  const core = b.g([0, 0, 0], null, up);
  b.a(core, 'breathe', { amp: 0.025, sp: 1.6 });
  b.p('sphere', STL, [0, 1.55, 0], [1.9, 1.7, 1.6], null, { parent: core, gloss: true });
  around(14, (a) => b.p('sphere', BR, [Math.cos(a) * 0.94, 1.6, Math.sin(a) * 0.8], 0.07, null, { parent: core, gloss: true }));
  const rope = s >= 3;
  b.p('torusFat', rope ? 0xf4efe2 : 0x2a3a6a, [0, 1.06, 0], [1.66, 1.42, rope ? 3 : 2.4], [90, 0, 0], { parent: core, gloss: !rope });
  if (rope) {
    b.p('torusThin', GOLD, [0, 1.06, 0], [1.7, 1.46, 4], [90, 0, 0], { parent: core, gloss: true });
    for (let i = -2; i <= 2; i++) b.p('box', 0xffffff, [i * 0.18, 0.82, 0.66], [0.1, 0.32, 0.02], [0, 0, i % 2 ? 15 : -15], { parent: core });
  } else for (let i = -2; i <= 2; i++) b.p('box', 0x2a3a6a, [i * 0.13, 0.78, 0.68], [0.08, 0.45, 0.04], null, { parent: core });
  if (s >= 2) {
    b.p('cyl', 0xff7a1a, [0, 1.45, 0.78], [0.5, 0.04, 0.5], [90, 0, 0], { parent: core, glow: 2.4 });
    for (let i = -1; i <= 1; i++) b.p('box', DK, [i * 0.14, 1.45, 0.8], [0.04, 0.5, 0.04], null, { parent: core });
  }
  for (const sd of [-1, 1]) {
    const arm = b.g([sd * 0.95, 1.9, 0], [0, 0, sd * -10], up);
    b.a(arm, 'swing', { ax: 'x', amp: 0.12, sp: 1.6, ph: sd });
    b.p('sphere', STL, [0, 0, 0], 0.62, null, { parent: arm, gloss: true });
    b.p('capsule', DK, [sd * 0.1, -0.3, 0.35], [0.36, 0.5, 0.36], [55, 0, 0], { parent: arm, gloss: true });
    b.p('sphere', BR, [sd * 0.12, -0.45, 0.72], 0.42, null, { parent: arm, gloss: true });
  }
  const hd = b.g([0, 2.55, 0.05], null, up);
  b.a(hd, 'glance', { ax: 'y', amp: 0.3, sp: 0.4, idle: true });
  b.p('sphere', STL, [0, 0, 0], [0.72, 0.66, 0.66], null, { parent: hd, gloss: true });
  b.p('box', DK, [0, 0.02, 0.3], [0.5, 0.18, 0.06], null, { parent: hd });
  for (const sd of [-1, 1]) b.p('box', 0x7fe8ff, [sd * 0.12, 0.03, 0.34], [0.12, 0.05, 0.02], null, { parent: hd, glow: 2.6 });
  b.p('cyl', DK, [0, 0.38, -0.05], [0.16, 0.2, 0.16], null, { parent: hd });
  b.p('sphere', DK, [0, 0.5, -0.12], [0.3, 0.16, 0.36], null, { parent: hd, gloss: true });
  b.p('cyl', COPPERISH(), [0, 2.1, -0.75], [0.26, 0.9, 0.26], [-15, 0, 0], { parent: up, gloss: true });
  puffs(b, up, [0, 2.75, -0.95], 3);
  if (s >= 1) around(10, (a, i) => b.p('sphere', 0xffffff, [Math.cos(a) * (0.9 + (i % 3) * 0.15), 0.46, Math.sin(a) * (0.9 + (i % 3) * 0.15)], 0.05, null, { glow: 0.6 }));
  if (s >= 3) for (const sd of [-1, 1]) {
    const bn = b.g([sd * 1.2, 0.45, -1.15]);
    b.p('cyl8', 0x6a4a2a, [0, 1.2, 0], [0.07, 2.4, 0.07], null, { parent: bn });
    const fl = b.g([0, 2.3, 0], null, bn);
    b.a(fl, 'swing', { ax: 'y', amp: 0.2, sp: 1.2, ph: sd });
    b.p('box', sd > 0 ? 0xd8344a : 0x2a6ae0, [0, -0.7, 0.2], [0.05, 1.3, 0.42], null, { parent: fl });
  }
  return { yaw, muzzles: [muzzleAt(b.root, [0, 0.55, 0])] };
};
function COPPERISH() { return 0xa8682a; }

// ================================================================ SKYGUARD FLAK: Firework Festival
M.flak = (b, s, L) => {
  const y = baseWood(b, 0xd8344a, 1.2, L);
  const RED = 0xd8344a, WH = 0xf4efe2, WD = 0x8a5a34;
  const COLS = [0xd8344a, 0x2a6ae0, 0xffb020, 0x2fb86a, 0x9a4ae0, 0xff7ab8];
  // bunting poles and pennant strings
  const P = [];
  around(4, (a) => {
    const x = Math.cos(a) * 1.2, z = Math.sin(a) * 1.2;
    P.push([x, z]);
    b.p('cyl8', WD, [x, y + 1.1, z], [0.09, 2.2, 0.09]);
    b.p('sphere', GOLD, [x, y + 2.24, z], 0.1, null, { gloss: true });
  }, Math.PI / 4);
  for (let i = 0; i < 4; i++) {
    const [x0, z0] = P[i], [x1, z1] = P[(i + 1) % 4];
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, len = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z1 - z0, x1 - x0);
    const st = b.g([mx, y + 2.05, mz], [0, -ang * R2D, 0]);
    b.p('box', 0x3a2a1a, [0, 0, 0], [len, 0.02, 0.02], null, { parent: st });
    for (let k = 0; k < 6; k++) b.p('tri', COLS[(k + i) % 6], [-len / 2 + (k + 0.5) * (len / 6), -0.12, 0], [0.2, 0.02, 0.2], [90, 0, 0], { parent: st });
    const ln = b.g([0, -0.05, 0], null, st);
    b.a(ln, 'swing', { ax: 'x', amp: 0.15, sp: 1.3, ph: i });
    b.p('box', 0x3a2a1a, [0, -0.12, 0], [0.02, 0.24, 0.02], null, { parent: ln });
    b.p('sphere', RED, [0, -0.42, 0], [0.34, 0.4, 0.34], null, { parent: ln, glow: 1.2 });
    for (const yy of [-0.22, -0.62]) b.p('cyl', GOLD, [0, yy, 0], [0.14, 0.05, 0.14], null, { parent: ln, gloss: true });
  }
  // the launcher crate on top of the cart
  const yaw = b.g([0, y, 0]);
  b.p('box', WD, [0, 0.3, 0], [1.1, 0.6, 1.1], null, { parent: yaw });
  for (let i = 0; i < 5; i++) b.p('box', i % 2 ? RED : WH, [-0.44 + i * 0.22, 0.3, 0.56], [0.22, 0.6, 0.02], null, { parent: yaw });
  b.p('box', RED, [0, 0.62, 0], [1.16, 0.06, 1.16], null, { parent: yaw });
  const pitch = b.g([0, 0.68, 0], [32, 0, 0], yaw);
  const rack = b.g([0, 0, 0], null, pitch);
  b.a(rack, 'recoil', { ax: 'y', amp: 0.14 });
  const nt = [4, 6, 9, 12][s], cols = nt <= 4 ? 2 : nt <= 9 ? 3 : 4, rows = Math.ceil(nt / cols);
  const muzzles = [];
  for (let i = 0; i < nt; i++) {
    const cx = ((i % cols) - (cols - 1) / 2) * 0.3, cz = (Math.floor(i / cols) - (rows - 1) / 2) * 0.3;
    const h = 0.85 + (i % 3) * 0.12;
    b.p('cyl', COLS[i % 6], [cx, h / 2, cz], [0.24, h, 0.24], null, { parent: rack, gloss: true });
    b.p('torusThin', 0xffe08a, [cx, h * 0.7, cz], [0.26, 0.26, 4], [90, 0, 0], { parent: rack });
    b.p('cone', WH, [cx, h + 0.1, cz], [0.24, 0.22, 0.24], null, { parent: rack });
    const fz = b.p('sphere', 0xffb347, [cx, h + 0.24, cz], 0.05, null, { parent: rack, glow: 3 });
    b.a(fz, 'pulse', { amp: 0.6, sp: 10, ph: i });
    muzzles.push(muzzleAt(rack, [cx, h + 0.3, cz]));
  }
  b.p('box', WD, [0, 0.05, 0], [cols * 0.3 + 0.2, 0.1, rows * 0.3 + 0.2], null, { parent: rack });
  // fireworks bursting overhead
  const nb = [1, 2, 3, 4][s];
  for (let k = 0; k < nb; k++) {
    const bx = [[0.6, 4.4, -0.3], [-0.9, 4.0, 0.4], [0.2, 4.9, 0.8], [-0.4, 4.6, -0.9]][k];
    const bu = b.g(bx);
    b.a(bu, 'pulse', { amp: 0.35, sp: 2.4 + k * 0.5, ph: k * 1.7 });
    b.a(bu, 'spin', { sp: 0.4 });
    const c = COLS[(k * 2) % 6];
    b.p('sphere', 0xffffff, [0, 0, 0], 0.16, null, { parent: bu, glow: 3 });
    around(10, (a) => b.p('blade', c, [Math.cos(a) * 0.45, Math.sin(a) * 0.45, 0], [0.06, 0.4, 0.06], [0, 0, a * R2D - 90], { parent: bu, glow: 2.8 }));
    around(8, (a) => b.p('blade', COLS[(k * 2 + 1) % 6], [Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42], [0.06, 0.36, 0.06], [90, -a * R2D, -90], { parent: bu, glow: 2.6 }));
  }
  if (s >= 2) around(3, (a, i) => {
    const x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05;
    b.p('box', COLS[i * 2], [x, y + 0.2, z], [0.4, 0.4, 0.4], [0, a * R2D, 0], { gloss: true });
    b.p('box', WH, [x, y + 0.41, z], [0.42, 0.04, 0.42], [0, a * R2D, 0]);
  }, 0.4);
  return { yaw, muzzles };
};

// ================================================================ WATCHER EYE: Great Stone Owl
M.eye = (b, s, L) => {
  const y = baseRune(b, 0xffb020, 1.1, L);
  const ST = 0x8a8a86, ST2 = 0x6a6a66, ST3 = 0xa8a8a0, AMB = 0xffb020;
  b.p('cyl8', ST2, [0, y + 0.5, 0], [0.95, 1.0, 0.95], null, { flat: true });
  b.p('cyl8', ST3, [0, y + 1.05, 0], [1.2, 0.12, 1.2], null, { flat: true });
  around(8, (a) => b.p('box', ST, [Math.cos(a) * 0.48, y + 0.5, Math.sin(a) * 0.48], [0.1, 0.9, 0.06], [0, -a * R2D + 90, 0]));
  const yaw = b.g([0, y + 1.1, 0]);
  const body = b.g([0, 0, 0], null, yaw);
  b.a(body, 'breathe', { amp: 0.02, sp: 1.2 });
  b.p('sphere', ST, [0, 0.85, 0], [1.3, 1.6, 1.15], null, { parent: body, flat: true });
  for (let r = 0; r < 3; r++) for (let c = -2; c <= 2; c++) b.p('leaf', ST3, [c * 0.15 + (r % 2) * 0.07, 0.48 + r * 0.24, 0.54 - Math.abs(c) * 0.04], [0.16, 0.22, 1], [0, 0, 180], { parent: body, flat: true });
  for (const sd of [-1, 1]) {
    b.p('sphere', ST2, [sd * 0.6, 0.85, -0.05], [0.36, 1.3, 0.95], [0, 0, sd * 8], { parent: body, flat: true });
    for (let i = 0; i < 3; i++) b.p('leaf', ST2, [sd * 0.62, 0.15 - i * 0.04, -0.2 + i * 0.2], [0.18, 0.4, 1], [0, 90, 180], { parent: body, flat: true });
    for (let t = 0; t < 3; t++) b.p('cone', 0xb89a5a, [sd * 0.28 + (t - 1) * 0.08, 0.05, 0.42], [0.07, 0.22, 0.07], [90, 0, 0], { parent: body });
  }
  if (s >= 1) for (const yy of [0.55, 0.85, 1.15]) b.p('box', AMB, [0, yy, 0.6], [0.22, 0.03, 0.02], null, { parent: body, glow: 2.2 });
  const head = b.g([0, 1.85, 0], null, yaw);
  b.a(head, 'glance', { ax: 'y', amp: 0.5, sp: 0.3, idle: true });
  b.p('sphere', ST, [0, 0, 0], [1.15, 0.95, 1.0], null, { parent: head, flat: true });
  for (const sd of [-1, 1]) {
    b.p('cyl', ST3, [sd * 0.25, 0.02, 0.4], [0.52, 0.06, 0.52], [90, 0, 0], { parent: head, flat: true });
    const e = b.g([sd * 0.25, 0.04, 0.45], null, head);
    b.a(e, 'blink', { r: 5.5 });
    b.p('cyl', AMB, [0, 0, 0], [0.36, 0.04, 0.36], [90, 0, 0], { parent: e, glow: 2.2 });
    b.p('cyl', 0x0a0a0a, [0, 0, 0.025], [0.17, 0.02, 0.17], [90, 0, 0], { parent: e });
    b.p('sphere', 0xffffff, [0.05, 0.05, 0.04], 0.035, null, { parent: e, glow: 2 });
    b.p('cone', ST2, [sd * 0.38, 0.5, -0.05], [0.18, 0.45, 0.14], [0, 0, sd * -20], { parent: head, flat: true });
    b.p('box', ST2, [sd * 0.18, 0.24, 0.44], [0.36, 0.07, 0.07], [0, 0, sd * -15], { parent: head });
  }
  b.p('cone', 0xb89a5a, [0, -0.12, 0.5], [0.13, 0.26, 0.13], [155, 0, 0], { parent: head });
  if (s >= 2) {
    around(5, (a) => b.p('hemi', 0x4f8a3a, [Math.cos(a) * 0.55, y + 1.12, Math.sin(a) * 0.55], [0.4, 0.14, 0.3], null, { flat: true }), 0.6);
    orbit(b, 4, 1.4, y + 1.6, (g) => b.p('leaf', AMB, [0, 0, 0], [0.16, 0.36, 1], [20, 0, 30], { parent: g, glow: 2 }), { sp: 0.7, dy: 0.5 });
  }
  if (s >= 3) for (const sd of [-1, 1]) {
    const x = sd * 1.2, z = -0.5;
    b.p('cyl8', ST2, [x, y + 0.6, z], [0.3, 1.2, 0.3], null, { flat: true });
    const o = b.g([x, y + 1.2, z], [0, sd * -25, 0]);
    b.p('sphere', ST, [0, 0.22, 0], [0.32, 0.42, 0.3], null, { parent: o, flat: true });
    b.p('sphere', ST, [0, 0.52, 0], [0.32, 0.26, 0.28], null, { parent: o, flat: true });
    for (const k of [-1, 1]) b.p('sphere', AMB, [k * 0.07, 0.53, 0.13], 0.06, null, { parent: o, glow: 2.4 });
  }
  return { yaw, muzzles: [muzzleAt(head, [0, 0.04, 0.6])] };
};

// ================================================================ SPIKE WEAVER: Hedgehog Fort
M.spike = (b, s, L) => {
  const y = baseWood(b, 0x8a5a34, 1.1, L);
  const yaw = b.g([0, y, 0]);
  const FUR = 0x8a5a3a, SKIN = 0xe8c8a0, SP = 0x4a3020, TIP = s >= 3 ? GOLD : 0xf4e4c4;
  const body = b.g([0, 0, 0], null, yaw);
  b.a(body, 'breathe', { amp: 0.03, sp: 1.8 });
  const C = [0, 0.75, -0.1], RAD = [0.85, 0.68, 0.95];
  b.p('sphere', FUR, C, [1.7, 1.36, 1.9], null, { parent: body });
  b.p('sphere', SKIN, [0, 0.6, 0.7], [0.82, 0.72, 0.72], null, { parent: body });
  b.p('cone', SKIN, [0, 0.55, 1.1], [0.36, 0.46, 0.36], [90, 0, 0], { parent: body });
  b.p('sphere', 0x1a1010, [0, 0.55, 1.34], 0.12, null, { parent: body, gloss: true });
  for (const sd of [-1, 1]) {
    eyeball(b, body, [sd * 0.2, 0.78, 0.98], 0.07, 0x1a1010, { white: 0x1a1010, irisGlow: 0, r: 4 + sd });
    b.p('hemi', SKIN, [sd * 0.34, 1.0, 0.62], [0.2, 0.18, 0.12], [0, 0, sd * -20], { parent: body });
    b.p('sphere', 0xffa0a0, [sd * 0.3, 0.55, 0.95], [0.12, 0.07, 0.04], null, { parent: body, opacity: 0.8 });
    for (const z of [-0.5, 0.35]) b.p('sphere', SKIN, [sd * 0.5, 0.1, z], [0.26, 0.2, 0.34], null, { parent: body });
  }
  const sp = b.g([0, 0, 0], null, body);
  b.a(sp, 'firePulse', { amp: 0.1 });
  const n = [30, 38, 46, 54][s];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, inc = Math.acos(1 - t * 1.25), az = i * 2.39996;
    if (Math.sin(inc) * Math.sin(az) > 0.42) continue;
    const g = surf(b, sp, C, RAD, inc, az);
    b.p('cone', SP, [0, 0.2, 0], [0.11, 0.48, 0.11], null, { parent: g });
    b.p('cone', TIP, [0, 0.47, 0], [0.05, 0.1, 0.05], null, { parent: g, gloss: true });
  }
  if (s >= 1) {
    for (const sd of [-1, 1]) {
      const pl = surf(b, body, C, RAD, 0.6, Math.PI * 1.5 + sd * 0.5);
      b.p('box', 0x9aa0a8, [0, 0.03, 0], [0.5, 0.06, 0.4], null, { parent: pl, gloss: true });
      around(4, (a) => b.p('sphere', 0x5a5e66, [Math.cos(a) * 0.2, 0.07, Math.sin(a) * 0.15], 0.04, null, { parent: pl }), Math.PI / 4);
    }
    const fp = surf(b, body, C, RAD, 0.1, Math.PI * 1.5);
    b.p('cyl8', 0x5a3a2a, [0, 0.45, 0], [0.04, 0.9, 0.04], null, { parent: fp });
    const fl = b.g([0, 0.8, 0], null, fp);
    b.a(fl, 'swing', { ax: 'y', amp: 0.3, sp: 1.6 });
    b.p('box', 0xd8344a, [0, 0, 0.22], [0.02, 0.22, 0.42], null, { parent: fl });
  }
  if (s >= 2) {
    const ap = surf(b, sp, C, RAD, 0.7, Math.PI * 1.15);
    b.p('sphere', 0xd8344a, [0, 0.55, 0], 0.18, null, { parent: ap, gloss: true });
    b.p('leaf', 0x4fa83a, [0.06, 0.7, 0], [0.08, 0.14, 1], [0, 0, -40], { parent: ap });
    around(7, (a, i) => {
      const g = radial(b, null, a, 1.2, y + 0.04);
      for (let k = 0; k < 3; k++) b.p('cone', SP, [0, 0.04, (k - 1) * 0.08], [0.06, 0.32, 0.06], [0, k * 20, 80 + k * 10], { parent: g });
    }, 0.3);
  }
  if (s >= 3) {
    const ln = b.g([0.9, y, 0.8]);
    b.p('cyl8', 0x3a3d44, [0, 0.5, 0], [0.06, 1.0, 0.06], null, { parent: ln });
    b.p('box', 0x3a3d44, [0, 1.05, 0], [0.24, 0.3, 0.24], null, { parent: ln });
    b.p('sphere', 0xffe08a, [0, 1.05, 0], 0.11, null, { parent: ln, glow: 2.8 });
  }
  return { yaw, muzzles: [muzzleAt(body, [0, 1.3, -0.65])] };
};

// ================================================================ GRAVITY MONK: Tide Moon
M.gravity = (b, s, L) => {
  const y = baseRune(b, 0x7fb8ff, 1.15, L);
  const ST = 0xbfb6a6, WAT = 0x2a7ad8;
  b.p('cyl8', 0x8a8478, [0, y + 0.18, 0], [2.1, 0.36, 2.1], null, { flat: true });
  b.p('cyl', WAT, [0, y + 0.34, 0], [1.85, 0.04, 1.85], null, { gloss: true, opacity: 0.85 });
  for (let i = 0; i < 2; i++) {
    const w = b.p('torusThin', 0xbfe8ff, [0, y + 0.37, 0], [0.8 + i * 0.55, 0.8 + i * 0.55, 3], [90, 0, 0], { glow: 1.4 });
    b.a(w, 'pulse', { amp: 0.15, sp: 2, ph: i * 1.5 });
  }
  b.p('cyl8', ST, [0, y + 0.9, 0], [0.42, 1.2, 0.42], null, { flat: true });
  b.p('cyl8', ST, [0, y + 1.55, 0], [0.7, 0.14, 0.7], null, { flat: true });
  for (let i = 0; i < 4; i++) b.p('box', 0x7fd8ff, [0, y + 0.6 + i * 0.22, 0.215], [0.14, 0.03, 0.02], null, { glow: 2 });
  const tc = b.g([0, y + 1.62, 0]);
  b.a(tc, 'spin', { sp: 1.2 });
  for (let i = 0; i < 7; i++) b.p('leaf', 0x7fc8ff, [Math.cos(i * 1.2) * 0.22, i * 0.15, Math.sin(i * 1.2) * 0.22], [0.16, 0.34, 1], [0, -i * 1.2 * R2D, 20], { parent: tc, glow: 1, opacity: 0.65 });
  const yaw = b.g([0, y + 2.85, 0]);
  const moon = b.g([0, 0, 0], null, yaw);
  b.a(moon, 'bob', { amp: 0.12, sp: 0.8 });
  const mo = b.g([0, 0, 0], null, moon);
  b.a(mo, 'spin', { sp: 0.25 });
  b.p('sphere', 0xf4f0e2, [0, 0, 0], 1.15, null, { parent: mo, gloss: true });
  for (let i = 0; i < 10; i++) {
    const inc = Math.acos(1 - ((i + 0.5) / 10) * 2), az = i * 2.39996;
    const g = surf(b, mo, [0, 0, 0], [0.56, 0.56, 0.56], inc, az);
    b.p('cyl', 0xd8d0c0, [0, -0.01, 0], [0.16 + (i % 3) * 0.06, 0.04, 0.16 + (i % 3) * 0.06], null, { parent: g });
  }
  b.p('ico1', 0xdff0ff, [0, 0, 0], 1.5, null, { parent: moon, glow: 0.8, opacity: 0.22 });
  if (s >= 1) orbit(b, 5, 1.3, y + 0.8, (g) => b.p('sphere', 0x7fc8ff, [0, 0, 0], [0.1, 0.14, 0.1], null, { parent: g, glow: 1.6, opacity: 0.8 }), { sp: 1.4, dy: 0.7, amp: 0.35 });
  if (s >= 2) {
    const sm = b.g([0, 0, 0], null, moon);
    b.a(sm, 'spin', { sp: 0.9 });
    b.p('sphere', 0xc8d0e0, [1.15, 0.3, 0], 0.32, null, { parent: sm, gloss: true });
  }
  if (s >= 3) {
    const st = b.g([0, 0, 0], [80, 0, 0], moon);
    b.a(st, 'spin', { ax: 'z', sp: 0.5 });
    ring(b, 0xdff0ff, [0, 0, 0], 1.0, st, { thin: true, th: 3, glow: 1.6, rot: [0, 0, 0] });
    around(8, (a) => b.p('star4', 0xffffff, [Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0], 0.12, null, { parent: st, glow: 3 }));
    goldTrim(b, y + 0.02, 1.15);
  }
  return { yaw, muzzles: [muzzleAt(moon, [0, 0, 0.6])] };
};

// ================================================================ HEX BREAKER: Cursed Tome
M.hex = (b, s, L) => {
  const y = baseRune(b, 0xb070ff, 1.1, L);
  const LTH = 0x4a1a5a, PAGE = 0xf4ecd8, VIO = 0xc070ff, ST = 0x6a6a66;
  b.p('cyl8', ST, [0, y + 0.5, 0], [0.5, 1.0, 0.5], null, { flat: true });
  b.p('cyl8', ST, [0, y + 0.05, 0], [0.9, 0.1, 0.9], null, { flat: true });
  around(3, (a, i) => {
    const x = Math.cos(a) * 0.95, z = Math.sin(a) * 0.95;
    b.p('cyl', 0x2a2030, [x, y + 0.2, z], [0.12, 0.4, 0.12]);
    flame(b, null, [x, y + 0.48, z], 0.08, VIO, i);
  }, 0.5);
  const yaw = b.g([0, y + 1.6, 0]);
  const bk = b.g([0, 0, 0], [-28, 0, 0], yaw);
  b.a(bk, 'bob', { amp: 0.08, sp: 1 });
  for (const sd of [-1, 1]) {
    b.p('box', LTH, [sd * 0.5, 0, 0], [0.98, 0.07, 1.3], [0, 0, sd * 8], { parent: bk });
    b.p('box', GOLD, [sd * 0.95, 0.02, 0.6], [0.12, 0.08, 0.12], [0, 0, sd * 8], { parent: bk, gloss: true });
    b.p('box', GOLD, [sd * 0.95, 0.02, -0.6], [0.12, 0.08, 0.12], [0, 0, sd * 8], { parent: bk, gloss: true });
    b.p('box', PAGE, [sd * 0.47, 0.09, 0], [0.88, 0.12, 1.2], [0, 0, sd * 8], { parent: bk });
    for (let r = 0; r < 4; r++) b.p('box', VIO, [sd * 0.47, 0.16, -0.38 + r * 0.24], [0.5 - (r % 2) * 0.15, 0.01, 0.04], [0, 0, sd * 8], { parent: bk, glow: 2 });
  }
  b.p('cyl', LTH, [0, -0.02, 0], [0.16, 1.3, 0.16], [90, 0, 0], { parent: bk });
  for (let i = 0; i < 2 + s; i++) {
    const pg = b.g([0, 0.16, 0], null, bk);
    b.a(pg, 'swing', { ax: 'z', amp: 1.1, sp: 1.2 + i * 0.35, ph: i * 1.3 });
    b.p('box', PAGE, [0.42, 0, 0], [0.84, 0.01, 1.16], null, { parent: pg });
  }
  const ch = b.g([0, 0, 0], [0, 0, 12], bk);
  around(18, (a, i) => b.p('torusThin', 0x6a6a72, [Math.cos(a) * 0.85, 0.05, Math.sin(a) * 0.85], [0.2, 0.13, 3], [0, -a * R2D + (i % 2 ? 90 : 0), 0], { parent: ch, gloss: true }));
  const lk = b.g([0.85, -0.25, 0.3], null, bk);
  b.a(lk, 'swing', { ax: 'x', amp: 0.2, sp: 1.5 });
  b.p('box', GOLD, [0, -0.1, 0], [0.2, 0.18, 0.08], null, { parent: lk, gloss: true });
  b.p('torusThin', 0x6a6a72, [0, 0.04, 0], [0.14, 0.18, 4], null, { parent: lk });
  const eg = b.g([0, 0.75, 0.05], null, yaw);
  b.a(eg, 'bob', { amp: 0.06, sp: 1.6 });
  eyeball(b, eg, [0, 0, 0], 0.22, VIO, { slit: true, irisGlow: 2.2, r: 5 });
  const rr = b.g([0, 0, 0], null, eg);
  b.a(rr, 'spin', { ax: 'z', sp: 1 });
  around(8, (a) => b.p('box', VIO, [Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0], [0.08, 0.14, 0.02], [0, 0, a * R2D], { parent: rr, glow: 2.4 }));
  if (s >= 1) orbit(b, 5, 1.3, y + 1.4, (g, i) => b.p('box', PAGE, [0, 0, 0], [0.32, 0.01, 0.42], [20 + i * 15, 0, 30], { parent: g }), { sp: 0.9, dy: 0.6, amp: 0.3 });
  if (s >= 2) {
    const c2 = b.g([0, 0, 0], [70, 0, 0], bk);
    around(16, (a, i) => b.p('torusThin', 0x6a6a72, [Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75], [0.18, 0.12, 3], [0, -a * R2D + (i % 2 ? 90 : 0), 0], { parent: c2, gloss: true }));
  }
  if (s >= 3) around(5, (a, i) => flame(b, null, [Math.cos(a) * 1.3, y + 0.2, Math.sin(a) * 1.3], 0.2, VIO, i), 0.2);
  return { yaw, muzzles: [muzzleAt(eg, [0, 0, 0.3])] };
};

// ================================================================ THORN WARDEN: Flytrap Matriarch
function trapHead(b, par, pos, sc, ph = 0) {
  const G1 = 0x4fa83a, G2 = 0x3a8a2e, IN = 0xd8344a;
  const hd = b.g(pos, null, par);
  hd.scale.setScalar(sc);
  const lo = b.g([0, 0, 0], [0, 0, 0], hd);
  b.p('hemi', G2, [0, 0, 0], [1.1, 0.42, 1.0], [180, 0, 0], { parent: lo });
  b.p('hemi', IN, [0, 0.01, 0], [0.98, 0.34, 0.88], [180, 0, 0], { parent: lo, glow: 0.4 });
  const upj = b.g([0, 0, -0.42], null, hd);
  b.a(upj, 'swing', { ax: 'x', amp: 0.22, sp: 2.2, ph });
  const uj = b.g([0, 0, 0.42], [-38, 0, 0], upj);
  b.p('hemi', G1, [0, 0, 0], [1.1, 0.42, 1.0], null, { parent: uj });
  b.p('hemi', IN, [0, -0.01, 0], [0.98, 0.34, 0.88], [180, 0, 0], { parent: uj, glow: 0.4 });
  around(12, (a) => {
    b.p('cone', 0xf4f0e2, [Math.cos(a) * 0.53, -0.08, Math.sin(a) * 0.48], [0.06, 0.24, 0.06], [180, 0, 0], { parent: uj });
    b.p('cone', 0xf4f0e2, [Math.cos(a) * 0.53, 0.08, Math.sin(a) * 0.48], [0.06, 0.24, 0.06], null, { parent: lo });
  });
  const dr = b.p('sphere', 0x9aff6a, [0.2, -0.12, 0.42], [0.06, 0.12, 0.06], null, { parent: lo, glow: 1.4, opacity: 0.7 });
  b.a(dr, 'pulse', { amp: 0.3, sp: 3, ph });
  return hd;
}
M.thorn = (b, s, L) => {
  const y = basePlat(b, 0x4fa83a, 1.1, L);
  b.p('hemi', 0x5a3a24, [0, y, 0], [2.0, 0.45, 2.0], null, { flat: true });
  around(7, (a, i) => b.p('hemi', 0x4f8a3a, [Math.cos(a) * 0.75, y + 0.1, Math.sin(a) * 0.75], [0.45, 0.16, 0.35], null, { flat: true }), 0.3);
  const yaw = b.g([0, y + 0.15, 0]);
  around(6, (a, i) => {
    const g = radial(b, yaw, a, 0.3, 0.08);
    b.p('leaf', i % 2 ? 0x4fa83a : 0x3a8a2e, [0.6, 0, 0], [0.7, 1.3, 1], [-75, 0, -90], { parent: g });
  });
  const stem = [[0, 0.45, 0], [0, 0.95, 0.05], [0, 1.45, 0.15], [0, 1.9, 0.28]];
  stem.forEach((p, i) => b.p('capsule', i % 2 ? 0x3a8a2e : 0x4fa83a, p, [0.32 - i * 0.03, 0.5, 0.32 - i * 0.03], [8 + i * 6, 0, 0], { parent: yaw }));
  for (const sd of [-1, 1]) b.p('leaf', 0x4fa83a, [sd * 0.3, 1.2, 0.1], [0.4, 0.8, 1], [0, sd * 30, sd * -55], { parent: yaw });
  const head = trapHead(b, yaw, [0, 2.4, 0.42], 1.0, 0);
  const minis = [0, 1, 2, 3][s];
  for (let i = 0; i < minis; i++) {
    const a = [0.5, 2.6, 1.6, 3.8][i];
    const x = Math.cos(a) * 1.05, z = Math.sin(a) * 1.05;
    b.p('capsule', 0x3a8a2e, [x, 0.35, z], [0.14, 0.55, 0.14], null, { parent: yaw });
    trapHead(b, yaw, [x, 0.85, z], 0.42, i + 1).rotation.y = -a + Math.PI / 2;
  }
  around(10, (a) => {
    const g = radial(b, null, a, 1.25, y + 0.05);
    b.p('capsule', 0x3a5a24, [0, 0.08, 0], [0.12, 0.34, 0.12], [90, 0, 0], { parent: g });
    b.p('cone', 0xc8b878, [0, 0.2, 0.1], [0.05, 0.16, 0.05], null, { parent: g });
  });
  if (s >= 3) for (let i = 0; i < 5; i++) {
    const f = b.p('sphere', 0xc8ff6a, [0, y + 1.2 + i * 0.3, 0], 0.07, null, { glow: 3 });
    b.a(f, 'orbit', { r: 1.0 + i * 0.15, sp: 0.8 + i * 0.2, ph: i * 1.3, amp: 0.3 });
  }
  return { yaw, muzzles: [muzzleAt(head, [0, 0, 0.5])], noAim: true };
};

// ================================================================ HARVESTER MILL: Dragon's Hoard
M.mill = (b, s, L) => {
  const y = basePlat(b, GOLD, 1.2, L);
  const yaw = b.g([0, y, 0]);
  const DR = 0x2f8a5a, DR2 = 0x1f6a44, BELLY = 0xe8d890, HORN = 0xf4e4c4;
  b.p('cone', GOLD, [0, 0.5, -0.15], [1.8, 1.0, 1.6], null, { parent: yaw, gloss: true, flat: true });
  const nc = [14, 20, 26, 32][s];
  for (let i = 0; i < nc; i++) {
    const a = i * 2.4, r = 0.25 + (i % 5) * 0.17, h = Math.max(0.05, 0.95 - r * 1.05);
    b.p('cyl', GOLD, [Math.cos(a) * r, h, Math.sin(a) * r - 0.15], [0.22, 0.04, 0.22], [(i % 3) * 20 - 20, 0, (i % 4) * 15], { parent: yaw, gloss: true });
  }
  around(6, (a, i) => b.p('oct', [0xd8344a, 0x2a6ae0, 0x2fb86a, 0x9a4ae0][i % 4], [Math.cos(a) * 0.5, 0.42 - (i % 2) * 0.12, Math.sin(a) * 0.45 - 0.15], 0.14, null, { parent: yaw, gloss: true, glow: 0.6 }), 0.3);
  if (s >= 2) {
    const cr = b.g([0, 1.02, -0.15], [8, 0, 6], yaw);
    b.p('torusFat', GOLD, [0, 0, 0], [0.4, 0.4, 1.5], [90, 0, 0], { parent: cr, gloss: true });
    around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.2, 0.12, Math.sin(a) * 0.2], [0.07, 0.18, 0.07], null, { parent: cr, gloss: true }));
  }
  // the dragon, curled around its gold and fast asleep
  const body = b.g([0, 0, 0], null, yaw);
  b.a(body, 'breathe', { amp: 0.03, sp: 0.9 });
  const N = 15;
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), a = Math.PI / 2 + 0.55 + t * (Math.PI * 2 - 1.1), r = 1.05 - t * 0.1;
    const sz = 0.62 - t * 0.44;
    const x = Math.cos(a) * r, z = Math.sin(a) * r - 0.1, yy = 0.32 + Math.sin(t * Math.PI) * 0.15;
    b.p('sphere', i % 2 ? DR : DR2, [x, yy, z], [sz, sz * 0.9, sz], null, { parent: body, gloss: true });
    if (i % 2 === 0 && i < N - 2) b.p('cone', BELLY, [x, yy + sz * 0.5, z], [sz * 0.25, sz * 0.4, sz * 0.25], null, { parent: body });
  }
  const ta = Math.PI / 2 - 0.55;
  b.p('cone', DR2, [Math.cos(ta) * 0.95 + 0.1, 0.3, Math.sin(ta) * 0.95], [0.16, 0.36, 0.16], [0, 0, -80], { parent: body });
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.55, 0.6, -0.75], [0, sd * 35, sd * -25], body);
    b.p('leaf', 0x3a9a6a, [sd * 0.3, 0.1, 0], [0.5, 0.75, 1], [0, 0, sd * -60], { parent: w, gloss: true });
    b.p('cyl8', DR2, [sd * 0.3, 0.3, 0], [0.04, 0.6, 0.04], [0, 0, sd * -60], { parent: w });
  }
  const head = b.g([0.42, 0.38, 1.0], [0, -35, 0], yaw);
  b.a(head, 'breathe', { amp: 0.03, sp: 0.9 });
  b.p('sphere', DR, [0, 0, 0], [0.62, 0.48, 0.66], null, { parent: head, gloss: true });
  b.p('box', DR, [0, -0.06, 0.38], [0.4, 0.28, 0.42], null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) {
    b.p('box', 0x0a2a1a, [sd * 0.2, 0.08, 0.24], [0.14, 0.03, 0.02], [0, 0, sd * 10], { parent: head });
    b.p('cone', HORN, [sd * 0.18, 0.2, -0.3], [0.1, 0.42, 0.1], [-120, 0, sd * 15], { parent: head });
    b.p('sphere', 0x0a1a10, [sd * 0.1, 0.0, 0.6], 0.04, null, { parent: head });
  }
  for (let i = 0; i < 3; i++) {
    const p = b.p('sphere', 0xbfbfbf, [0.05, 0.1 + i * 0.12, 0.62 + i * 0.08], 0.05 + i * 0.03, null, { parent: head, opacity: 0.45, soft: true });
    b.a(p, 'float', { amp: 0.1, sp: 1.2, ph: i });
  }
  for (let i = 0; i < 3; i++) {
    const zz = b.g([0.3 + i * 0.25, 0.9 + i * 0.35, 1.0], [0, -35, 0], yaw);
    b.a(zz, 'float', { amp: 0.12, sp: 1, ph: i * 1.4 });
    const k = 0.1 + i * 0.04;
    b.p('box', 0xfff6d8, [0, k, 0], [k * 2, 0.04, 0.02], null, { parent: zz, glow: 1.4 });
    b.p('box', 0xfff6d8, [0, 0, 0], [k * 2.6, 0.04, 0.02], [0, 0, 45], { parent: zz, glow: 1.4 });
    b.p('box', 0xfff6d8, [0, -k, 0], [k * 2, 0.04, 0.02], null, { parent: zz, glow: 1.4 });
  }
  if (s >= 1) for (const [x, z, r] of [[-1.15, 0.6, 25], [1.15, -0.7, -30]]) {
    const ch = b.g([x, 0, z], [0, r, 0], yaw);
    b.p('box', 0x6a3a1a, [0, 0.2, 0], [0.55, 0.38, 0.4], null, { parent: ch });
    b.p('box', GOLD, [0, 0.42, -0.05], [0.58, 0.07, 0.44], [-28, 0, 0], { parent: ch, gloss: true });
    b.p('sphere', GOLD, [0, 0.4, 0.05], [0.45, 0.12, 0.28], null, { parent: ch, gloss: true, glow: 0.5 });
  }
  if (s >= 3) orbit(b, 6, 1.5, y + 1.0, (g) => b.p('star4', GOLD, [0, 0, 0], 0.14, null, { parent: g, glow: 2.6 }), { sp: 0.6, dy: 0.6 });
  return { yaw, muzzles: [muzzleAt(head, [0, -0.05, 0.62])], noAim: true };
};

// ================================================================ WAR DRUMMER: Disco Stage
M.drum = (b, s, L) => {
  const COLS = [0xff3af2, 0x2af6ff, 0xffe066, 0x7fff6a, 0xff7a3a, 0x9a6aff];
  b.p('box', 0x1a1a24, [0, 0.22, 0], [2.7, 0.44, 2.2], null, { gloss: true });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const t = b.p('box', COLS[(r * 4 + c) % 6], [-0.96 + c * 0.64, 0.45, -0.6 + r * 0.6], [0.58, 0.03, 0.54], null, { glow: 1.3 });
    b.a(t, 'pulse', { amp: 0.06, sp: 6, ph: r + c * 1.7 });
  }
  const yaw = b.g([0, 0.46, 0]);
  for (const sd of [-1, 1]) {
    const sp = b.g([sd * 1.05, 0, -0.55], [0, sd * -15, 0], yaw);
    b.p('box', 0x14141a, [0, 0.75, 0], [0.62, 1.5, 0.55], null, { parent: sp, gloss: true });
    for (const [yy, d] of [[0.45, 0.46], [1.05, 0.3], [1.38, 0.14]]) {
      b.p('cyl', 0x2a2a34, [0, yy, 0.28], [d, 0.04, d], [90, 0, 0], { parent: sp });
      const cn = b.p('cyl', 0x3a3a48, [0, yy, 0.29], [d * 0.6, 0.05, d * 0.6], [90, 0, 0], { parent: sp, gloss: true });
      b.a(cn, 'pulse', { amp: 0.12, sp: 8, ph: yy });
    }
    b.p('box', COLS[sd > 0 ? 1 : 0], [0, 1.5, 0.28], [0.5, 0.04, 0.02], null, { parent: sp, glow: 2.4 });
  }
  const tr = b.g([0, 0, -0.95], null, yaw);
  for (const sd of [-1, 1]) b.p('box', 0x8a909a, [sd * 1.25, 1.55, 0], [0.12, 3.1, 0.12], null, { parent: tr, gloss: true });
  b.p('box', 0x8a909a, [0, 3.1, 0], [2.6, 0.14, 0.14], null, { parent: tr, gloss: true });
  b.p('box', 0x8a909a, [0, 3.1, 0.5], [0.1, 0.1, 1.0], null, { parent: tr, gloss: true });
  const ball = b.g([0, 2.55, 0.95], null, yaw);
  b.p('cyl8', 0x3a3d44, [0, 0.4, 0], [0.03, 0.5, 0.03], null, { parent: ball });
  const bs = b.g([0, 0, 0], null, ball);
  b.a(bs, 'spin', { sp: 1.2 });
  b.p('ico1', 0xe8ecf4, [0, 0, 0], 0.62, null, { parent: bs, gloss: true, flat: true });
  around(8, (a, i) => b.p('box', 0xffffff, [Math.cos(a) * 0.3, (i % 3 - 1) * 0.12, Math.sin(a) * 0.3], [0.06, 0.06, 0.02], [0, -a * R2D, 0], { parent: bs, glow: 2.4 }));
  const beams = b.g([0, 0, 0], null, ball);
  b.a(beams, 'spin', { sp: -0.8 });
  around(4, (a, i) => b.p('cone', COLS[i], [Math.cos(a) * 0.6, -0.7, Math.sin(a) * 0.6], [0.3, 1.2, 0.3], [Math.sin(a) * -30, 0, Math.cos(a) * 30], { parent: beams, glow: 1.4, opacity: 0.25 }));
  for (let i = 0; i < 3; i++) {
    const sl = b.g([-0.8 + i * 0.8, 3.0, 0], [-30, 0, 0], tr);
    b.a(sl, 'swing', { ax: 'z', amp: 0.4, sp: 1.2 + i * 0.3, ph: i });
    b.p('cyl', 0x24262b, [0, -0.2, 0.1], [0.22, 0.35, 0.22], [60, 0, 0], { parent: sl, gloss: true });
    b.p('cone', COLS[i + 2], [0, -1.0, 0.55], [0.5, 1.3, 0.5], [60 - 180, 0, 0], { parent: sl, glow: 1.4, opacity: 0.22 });
  }
  const dj = b.g([0, 0, 0.55], null, yaw);
  b.p('box', 0x24262b, [0, 0.35, 0], [1.1, 0.7, 0.4], null, { parent: dj, gloss: true });
  b.p('box', COLS[1], [0, 0.35, 0.21], [0.9, 0.08, 0.01], null, { parent: dj, glow: 2.2 });
  for (const sd of [-1, 1]) {
    const tt = b.g([sd * 0.3, 0.72, 0], null, dj);
    b.a(tt, 'spin', { sp: 3 });
    b.p('cyl', 0x0a0a0e, [0, 0, 0], [0.34, 0.03, 0.34], null, { parent: tt, gloss: true });
    b.p('cyl', COLS[0], [0, 0.02, 0], [0.1, 0.02, 0.1], null, { parent: tt, glow: 2 });
  }
  if (s >= 2) for (let i = 0; i < 3; i++) {
    const lz = b.g([0, 2.5, 0.95], [0, i * 60, 0], yaw);
    b.a(lz, 'spin', { sp: 1.5 + i * 0.4 });
    b.p('box', COLS[i * 2 % 6], [1.2, -0.6, 0], [2.4, 0.03, 0.03], [0, 0, 28], { parent: lz, glow: 2.6 });
  }
  if (s >= 1) orbit(b, 8, 1.6, 1.6, (g, i) => b.p('box', COLS[i % 6], [0, 0, 0], [0.12, 0.02, 0.08], [i * 30, i * 20, 0], { parent: g, glow: 1.6 }), { sp: 0.9, dy: 0.9, dr: 0.2, amp: 0.4 });
  if (s >= 3) {
    const sg = b.g([0, 3.45, -0.95], null, yaw);
    b.p('box', 0x14141a, [0, 0, 0], [1.6, 0.42, 0.06], null, { parent: sg });
    for (let i = 0; i < 5; i++) b.p('box', COLS[i % 6], [-0.6 + i * 0.3, 0, 0.04], [0.18, 0.26, 0.02], null, { parent: sg, glow: 2.4 });
  }
  return { yaw, muzzles: [muzzleAt(ball, [0, 0, 0])], noAim: true };
};

// ================================================================ BEACON SPIRE: Star Observatory
M.beacon = (b, s, L) => {
  const y = baseRune(b, 0x9fb8ff, 1.15, L);
  const WH = 0xece8e0, DK = 0x2a2d3a;
  b.p('cyl8', WH, [0, y + 0.6, 0], [1.85, 1.2, 1.85], null, { flat: true });
  b.p('cyl8', 0xc8c4bc, [0, y + 1.22, 0], [1.95, 0.08, 1.95], null, { flat: true });
  b.p('box', 0x6a3a1a, [0, y + 0.4, 0.9], [0.4, 0.8, 0.06]);
  around(6, (a) => b.p('box', 0xffe08a, [Math.cos(a) * 0.92, y + 0.75, Math.sin(a) * 0.92], [0.18, 0.3, 0.02], [0, -a * R2D + 90, 0], { glow: 1.8 }), Math.PI / 6 + Math.PI / 2);
  const yaw = b.g([0, y + 1.25, 0]);
  const dome = b.g([0, 0, 0], null, yaw);
  b.a(dome, 'spin', { sp: 0.22 });
  b.p('hemi', 0xc8ccd4, [0, 0, 0], [1.85, 1.6, 1.85], null, { parent: dome, gloss: true });
  for (let i = 0; i < 6; i++) {
    const ph = (10 + i * 13) / R2D;
    b.p('box', DK, [0, 0.8 * Math.cos(ph), 0.925 * Math.sin(ph)], [0.42, 0.04, 0.2], [ph * R2D, 0, 0], { parent: dome });
  }
  const tel = b.g([0, 0.5, 0.15], [-38, 0, 0], dome);
  b.a(tel, 'swing', { ax: 'x', amp: 0.12, sp: 0.5 });
  b.p('cyl', 0xf4efe2, [0, 0, 0.8], [0.4, 1.8, 0.4], [90, 0, 0], { parent: tel, gloss: true });
  for (const z of [0.2, 1.0, 1.6]) b.p('torusThin', GOLD, [0, 0, z], [0.44, 0.44, 5], null, { parent: tel, gloss: true });
  b.p('cyl', 0x9fd8ff, [0, 0, 1.71], [0.32, 0.02, 0.32], [90, 0, 0], { parent: tel, glow: 2.4 });
  b.p('cyl', DK, [0, 0, -0.1], [0.22, 0.2, 0.22], [90, 0, 0], { parent: tel });
  orbit(b, 5, 1.55, y + 2.3, (g) => b.p('star4', 0xffffff, [0, 0, 0], 0.13, null, { parent: g, glow: 3 }), { sp: 0.6, dy: 0.5 });
  if (s >= 1) for (let i = 0; i < 2; i++) {
    const pl = b.g([0, y + 2.1 + i * 0.5, 0], [i ? 15 : -10, 0, 0]);
    b.a(pl, 'spin', { sp: i ? 0.5 : -0.7 });
    b.p('torusThin', 0x9fb8ff, [0, 0, 0], [2.6 + i * 0.6, 2.6 + i * 0.6, 2], [90, 0, 0], { parent: pl, glow: 1.2, opacity: 0.6 });
    b.p('sphere', i ? 0xff9a5a : 0x7fb8ff, [1.3 + i * 0.3, 0, 0], 0.18 + i * 0.05, null, { parent: pl, gloss: true });
  }
  if (s >= 2) {
    const sc = b.g([0, y + 0.02, 0]);
    b.a(sc, 'spin', { sp: 0.15 });
    b.p('ring', 0x9fb8ff, [0, 0, 0], [3.3, 1, 3.3], null, { parent: sc, glow: 1.4 });
    around(12, (a) => b.p('star4', 0xffffff, [Math.cos(a) * 1.45, 0.02, Math.sin(a) * 1.45], 0.12, [90, 0, 0], { parent: sc, glow: 2.6 }));
  }
  if (s >= 3) {
    const ds = b.g([1.15, y + 1.2, -0.6], [0, -40, 0]);
    b.p('cyl8', DK, [0, 0.4, 0], [0.06, 0.8, 0.06], null, { parent: ds });
    b.p('hemi', 0xf4f6ff, [0, 0.9, 0.05], [0.7, 0.22, 0.7], [-60, 0, 0], { parent: ds, gloss: true });
    const cn = b.g([0, 2.0, 0], null, yaw);
    b.a(cn, 'spin', { sp: 0.3 });
    const pts = [[0.5, 0.2, 0.3], [0.1, 0.6, -0.2], [-0.4, 0.35, 0.25], [-0.6, 0.8, -0.1]];
    pts.forEach((p, i) => {
      b.p('star4', 0xffffff, p, 0.1, null, { parent: cn, glow: 3 });
      if (i) {
        const q = pts[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], dz = p[2] - q[2], len = Math.hypot(dx, dy, dz);
        const ln = b.g([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [0, -Math.atan2(dz, dx) * R2D, Math.asin(dy / len) * R2D], cn);
        b.p('box', 0x9fd8ff, [0, 0, 0], [len, 0.015, 0.015], null, { parent: ln, glow: 2 });
      }
    });
  }
  return { yaw, muzzles: [muzzleAt(tel, [0, 0, 1.75])], noAim: true };
};

// ================================================================ COMMANDER: War Elephant
M.commander = (b, s, L) => {
  const y = basePlat(b, 0xd8344a, 1.2, L);
  const GR = 0x8a8a96, GR2 = 0x6e6e7a, RED = 0xd8344a;
  const yaw = b.g([0, y, 0]);
  for (const [x, z] of [[-0.42, 0.45], [0.42, 0.45], [-0.42, -0.6], [0.42, -0.6]]) {
    b.p('cyl', GR, [x, 0.45, z], [0.44, 0.9, 0.44], null, { parent: yaw });
    for (let t = -1; t <= 1; t++) b.p('hemi', 0xf4efe2, [x + t * 0.1, 0.0, z + 0.2], [0.1, 0.1, 0.08], null, { parent: yaw });
    if (s >= 3) b.p('torusThin', GOLD, [x, 0.75, z], [0.46, 0.46, 5], [90, 0, 0], { parent: yaw, gloss: true });
  }
  const body = b.g([0, 0, 0], null, yaw);
  b.a(body, 'breathe', { amp: 0.02, sp: 1.2 });
  b.p('sphere', GR, [0, 1.35, -0.1], [1.45, 1.25, 1.95], null, { parent: body });
  for (const sd of [-1, 1]) {
    b.p('box', RED, [sd * 0.7, 1.2, -0.1], [0.04, 0.62, 1.45], null, { parent: body });
    b.p('box', GOLD, [sd * 0.72, 0.9, -0.1], [0.04, 0.06, 1.47], null, { parent: body, gloss: true });
    around(4, (a, i) => b.p('sphere', GOLD, [sd * 0.73, 1.2, -0.65 + i * 0.36], 0.05, null, { parent: body, gloss: true }));
  }
  const head = b.g([0, 1.72, 0.95], null, yaw);
  b.a(head, 'glance', { ax: 'y', amp: 0.25, sp: 0.35, idle: true });
  b.p('sphere', GR, [0, 0, 0], [0.95, 0.95, 0.9], null, { parent: head });
  b.p('box', RED, [0, 0.25, 0.38], [0.5, 0.45, 0.04], [-15, 0, 0], { parent: head });
  b.p('box', GOLD, [0, 0.25, 0.4], [0.42, 0.06, 0.04], [-15, 0, 0], { parent: head, gloss: true });
  b.p('oct', RED, [0, 0.4, 0.4], 0.1, null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) {
    const ear = b.g([sd * 0.42, 0.1, -0.05], null, head);
    b.a(ear, 'flap', { ax: 'y', amp: 0.3, sp: 1.4, ph: sd > 0 ? 0 : 1.5 });
    b.p('sphere', GR2, [sd * 0.3, 0, 0], [0.62, 0.8, 0.08], [0, sd * 25, 0], { parent: ear });
    b.p('sphere', 0x101014, [sd * 0.28, 0.08, 0.38], 0.08, null, { parent: head, gloss: true });
    b.p('cone', 0xf4efe2, [sd * 0.22, -0.35, 0.52], [0.12, 0.6, 0.12], [75, 0, sd * -10], { parent: head, gloss: true });
    b.p('cone', GOLD, [sd * 0.24, -0.42, 0.83], [0.08, 0.1, 0.08], [75, 0, 0], { parent: head, gloss: true });
  }
  const tk = b.g([0, -0.2, 0.42], null, head);
  b.a(tk, 'swing', { ax: 'x', amp: 0.2, sp: 1.1 });
  for (let i = 0; i < 5; i++) b.p('capsule', GR, [0, -0.2 - i * 0.2, 0.06 + i * i * 0.025], [0.24 - i * 0.025, 0.25, 0.24 - i * 0.025], [i * 12, 0, 0], { parent: tk });
  b.p('cyl', GR2, [0, -1.02, 0.6], [0.16, 0.12, 0.16], [60, 0, 0], { parent: tk });
  const tl = b.g([0, 1.35, -1.05], null, yaw);
  b.a(tl, 'swing', { ax: 'z', amp: 0.25, sp: 1.5 });
  b.p('cyl8', GR2, [0, -0.3, -0.05], [0.05, 0.6, 0.05], [15, 0, 0], { parent: tl });
  b.p('cone', 0x3a3a40, [0, -0.62, -0.12], [0.12, 0.2, 0.12], [180, 0, 0], { parent: tl });
  // howdah tower with banners
  const hw = b.g([0, 1.95, -0.25], null, yaw);
  b.p('box', RED, [0, 0.25, 0], [1.0, 0.5, 0.9], null, { parent: hw });
  b.p('box', GOLD, [0, 0.52, 0], [1.06, 0.06, 0.96], null, { parent: hw, gloss: true });
  around(4, (a) => b.p('cyl8', GOLD, [Math.cos(a) * 0.62, 0.85, Math.sin(a) * 0.58], [0.05, 0.6, 0.05], null, { parent: hw, gloss: true }), Math.PI / 4);
  b.p('frustum4', RED, [0, 1.3, 0], [1.15, 0.35, 1.1], null, { parent: hw });
  b.p('cone', GOLD, [0, 1.6, 0], [0.22, 0.3, 0.22], null, { parent: hw, gloss: true });
  const nb = [1, 2, 2, 3][s];
  const flags = [];
  for (let i = 0; i < nb; i++) {
    const x = nb === 1 ? 0 : (i - (nb - 1) / 2) * 0.55;
    const pl = b.g([x, 1.6, -0.2], null, hw);
    b.p('cyl8', GOLD, [0, 0.55, 0], [0.04, 1.1, 0.04], null, { parent: pl, gloss: true });
    const fl = b.g([0, 1.05, 0], null, pl);
    b.a(fl, 'swing', { ax: 'y', amp: 0.3, sp: 1.5, ph: i });
    b.p('box', RED, [0.3, -0.2, 0], [0.55, 0.4, 0.03], null, { parent: fl });
    b.p('star4', GOLD, [0.3, -0.2, 0.03], 0.16, null, { parent: fl, glow: 1.4 });
    flags.push(pl);
  }
  if (s >= 2) for (const sd of [-1, 1]) {
    b.p('cyl', 0xc8925a, [sd * 0.58, 0.25, 0], [0.32, 0.3, 0.32], [0, 0, 90], { parent: hw });
    b.p('cyl', 0xf4efe2, [sd * 0.74, 0.25, 0], [0.3, 0.01, 0.3], [0, 0, 90], { parent: hw });
  }
  return { yaw, muzzles: [muzzleAt(flags[0], [0, 1.15, 0])], noAim: true };
};

// ================================================================ FORGE SMITH: Workshop Bot
M.forge = (b, s, L) => {
  const y = baseMech(b, 0xffb347, 1.15, L);
  const YEL = 0xf0b030, DK = 0x2a2d34, ST = 0x8a909a;
  const yaw = b.g([0, y, 0]);
  for (const sd of [-1, 1]) {
    b.p('box', DK, [sd * 0.5, 0.2, -0.1], [0.32, 0.4, 1.3], null, { parent: yaw, gloss: true });
    for (let i = 0; i < 4; i++) b.p('cyl', ST, [sd * 0.5, 0.2, -0.6 + i * 0.33], [0.3, 0.36, 0.3], [0, 0, 90], { parent: yaw });
  }
  const bot = b.g([0, 0.45, -0.1], null, yaw);
  b.a(bot, 'bob', { amp: 0.04, sp: 2 });
  b.p('box', YEL, [0, 0.7, 0], [1.15, 1.0, 0.85], null, { parent: bot, gloss: true });
  for (let i = 0; i < 6; i++) b.p('box', i % 2 ? 0x1a1a1a : YEL, [-0.48 + i * 0.19, 0.28, 0.43], [0.19, 0.16, 0.02], [0, 0, 30], { parent: bot });
  b.p('cyl', ST, [0, 0.8, 0.43], [0.3, 0.04, 0.3], [90, 0, 0], { parent: bot, gloss: true });
  const nd = b.g([0, 0.8, 0.46], null, bot);
  b.a(nd, 'swing', { ax: 'z', amp: 0.8, sp: 2 });
  b.p('box', 0xd8344a, [0, 0.06, 0], [0.02, 0.12, 0.01], null, { parent: nd });
  const hd = b.g([0, 1.45, 0], null, bot);
  b.a(hd, 'glance', { ax: 'y', amp: 0.4, sp: 0.5, idle: true });
  b.p('cyl', ST, [0, -0.12, 0], [0.2, 0.2, 0.2], null, { parent: hd });
  b.p('box', DK, [0, 0.12, 0], [0.62, 0.42, 0.5], null, { parent: hd, gloss: true });
  b.p('box', 0x0e2a30, [0, 0.12, 0.26], [0.5, 0.28, 0.02], null, { parent: hd });
  for (const sd of [-1, 1]) {
    const e = b.p('box', 0x7fe8ff, [sd * 0.12, 0.15, 0.27], [0.1, 0.06, 0.01], null, { parent: hd, glow: 2.6 });
    b.a(e, 'blink', { r: 4 });
  }
  b.p('cyl8', ST, [0.2, 0.5, 0], [0.03, 0.3, 0.03], null, { parent: hd });
  b.p('sphere', 0xff3a2a, [0.2, 0.66, 0], 0.05, null, { parent: hd, glow: 3 });
  // six arms, six tools
  const tools = ['hammer', 'wrench', 'saw', 'drill', 'torch', 'driver'];
  tools.forEach((tool, i) => {
    const sd = i % 2 ? 1 : -1, row = Math.floor(i / 2);
    const sh = b.g([sd * 0.62, 1.05 - row * 0.3, 0.05], [0, sd * -20, sd * (-50 + row * 35)], bot);
    b.a(sh, i % 3 === 0 ? 'drum' : 'swing', i % 3 === 0 ? { ax: 'x', amp: -0.6, sp: 4 + i, ph: i } : { ax: 'x', amp: 0.25, sp: 1.6 + i * 0.2, ph: i });
    b.p('sphere', ST, [0, 0, 0], 0.18, null, { parent: sh, gloss: true });
    b.p('box', DK, [sd * 0.25, 0, 0], [0.42, 0.1, 0.1], null, { parent: sh });
    const el = b.g([sd * 0.48, 0, 0], [0, 0, sd * 60], sh);
    b.p('sphere', ST, [0, 0, 0], 0.11, null, { parent: el });
    b.p('box', YEL, [0, 0.2, 0], [0.08, 0.36, 0.08], null, { parent: el });
    const t = b.g([0, 0.42, 0], null, el);
    if (tool === 'hammer') {
      b.p('cyl8', 0x6a3a1a, [0, 0.12, 0], [0.04, 0.3, 0.04], null, { parent: t });
      b.p('box', ST, [0, 0.3, 0], [0.26, 0.12, 0.12], null, { parent: t, gloss: true });
    } else if (tool === 'wrench') {
      b.p('box', ST, [0, 0.15, 0], [0.06, 0.32, 0.03], null, { parent: t, gloss: true });
      b.p('torusThin', ST, [0, 0.34, 0], [0.14, 0.14, 8], null, { parent: t, gloss: true });
    } else if (tool === 'saw') {
      const g = b.g([0, 0.2, 0], [0, 90, 0], t);
      b.a(g, 'spin', { ax: 'z', sp: 9 });
      b.p('gear', 0xd8dde4, [0, 0, 0], [0.4, 0.4, 0.04], null, { parent: g, gloss: true });
    } else if (tool === 'drill') {
      const g = b.g([0, 0.05, 0], null, t);
      b.a(g, 'spin', { sp: 12 });
      b.p('cyl', YEL, [0, 0, 0], [0.14, 0.12, 0.14], null, { parent: g });
      b.p('cone', 0xd8dde4, [0, 0.2, 0], [0.1, 0.3, 0.1], null, { parent: g, gloss: true });
    } else if (tool === 'torch') {
      b.p('cyl', 0x3a3d44, [0, 0.1, 0], [0.08, 0.2, 0.08], null, { parent: t });
      flame(b, t, [0, 0.28, 0], 0.08, 0x7fd8ff, i);
    } else {
      b.p('cyl', 0xd8344a, [0, 0.06, 0], [0.08, 0.14, 0.08], null, { parent: t });
      b.p('cyl8', 0xd8dde4, [0, 0.24, 0], [0.025, 0.24, 0.025], null, { parent: t });
    }
  });
  const anv = b.g([0, 0.05, 0.95], null, yaw);
  b.p('box', DK, [0, 0.15, 0], [0.3, 0.3, 0.3], null, { parent: anv, gloss: true });
  b.p('box', 0x4a4e56, [0, 0.38, 0], [0.62, 0.16, 0.34], null, { parent: anv, gloss: true });
  b.p('cone', 0x4a4e56, [0.4, 0.38, 0], [0.16, 0.25, 0.16], [0, 0, -90], { parent: anv, gloss: true });
  const sp = b.p('star4', 0xffb347, [0, 0.55, 0], 0.16, null, { parent: anv, glow: 3 });
  b.a(sp, 'pulse', { amp: 0.8, sp: 7 });
  if (s >= 1) {
    const tb = b.g([-0.95, 0, 0.5], [0, 30, 0], yaw);
    b.p('box', 0xd8344a, [0, 0.2, 0], [0.5, 0.3, 0.3], null, { parent: tb, gloss: true });
    b.p('box', 0x3a3d44, [0, 0.4, 0], [0.4, 0.04, 0.06], null, { parent: tb });
  }
  if (s >= 2) puffs(b, bot, [-0.35, 1.3, -0.4], 3, 0xd8dde4, 0.45);
  if (s >= 3) orbit(b, 4, 1.45, y + 1.0, (g) => {
    const s2 = b.g([0, 0, 0], [90, 0, 0], g);
    b.a(s2, 'spin', { ax: 'z', sp: 2 });
    b.p('gear6', 0xffb347, [0, 0, 0], [0.32, 0.32, 0.06], null, { parent: s2, gloss: true });
  }, { sp: 0.8 });
  return { yaw, muzzles: [muzzleAt(anv, [0, 0.6, 0])], noAim: true };
};

// ================================================================ MENDER LANTERN: Spirit Tree
M.mender = (b, s, L) => {
  const y = basePlat(b, 0x7fe8c0, 1.15, L);
  const BARK = 0x6a4a3a, BARK2 = 0x52382c;
  around(6, (a, i) => {
    const g = radial(b, null, a, 0.42, y + 0.06);
    b.p('capsule', i % 2 ? BARK : BARK2, [0.3, 0, 0], [0.18, 0.55, 0.18], [0, 0, -82], { parent: g });
  }, 0.3);
  const yaw = b.g([0, y, 0]);
  const segs = [[0, 0.35, 0, 0.62, 0], [0.06, 0.95, 0.02, 0.5, 10], [-0.02, 1.5, -0.04, 0.42, -8], [0.05, 2.0, 0.02, 0.36, 6]];
  segs.forEach(([x, yy, z, w, r], i) => b.p('cyl8', i % 2 ? BARK : BARK2, [x, yy, z], [w, 0.65, w], [0, i * 25, r], { parent: yaw, flat: true }));
  for (let i = 0; i < 4; i++) {
    const r = b.p('box', 0x7fe8c0, [0, 0.6 + i * 0.4, 0.27 - i * 0.03], [0.1, 0.04, 0.02], [0, 0, i * 30], { parent: yaw, glow: 2.4 });
    b.a(r, 'pulse', { amp: 0.3, sp: 2, ph: i });
  }
  around(5, (a) => {
    const g = radial(b, yaw, a, 0.1, 2.1);
    b.p('cyl8', BARK, [0.35, 0.2, 0], [0.1, 0.75, 0.1], [0, 0, -55], { parent: g });
  }, 0.4);
  const can = b.g([0, 2.75, 0], null, yaw);
  b.a(can, 'breathe', { amp: 0.03, sp: 1 });
  const CC = [0x7fe8c0, 0x9ff0d8, 0xffb8e0, 0x6ad8b0];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.3, r = i ? 0.55 + (i % 2) * 0.15 : 0;
    b.p('sphere', CC[i % 4], [Math.cos(a) * r, (i % 3) * 0.18 - 0.1, Math.sin(a) * r], 0.75 - (i % 3) * 0.1, null, { parent: can, soft: true, glow: 0.5 });
  }
  const nf = [4, 5, 6, 8][s];
  for (let i = 0; i < nf; i++) {
    const a = i * (Math.PI * 2 / nf) + 0.3;
    const lf = b.g([Math.cos(a) * 0.85, -0.3, Math.sin(a) * 0.85], null, can);
    b.a(lf, 'swing', { ax: i % 2 ? 'x' : 'z', amp: 0.15, sp: 1.2 + (i % 3) * 0.2, ph: i });
    b.p('box', 0x3a5a3a, [0, -0.15, 0], [0.02, 0.3, 0.02], null, { parent: lf });
    b.p('sphere', 0xffe08a, [0, -0.42, 0], [0.24, 0.3, 0.24], null, { parent: lf, glow: 2.2 });
    b.p('cyl', 0x5a3a2a, [0, -0.28, 0], [0.12, 0.06, 0.12], null, { parent: lf });
  }
  orbit(b, 6 + s * 2, 1.2, y + 1.0, (g) => b.p('sphere', 0xdfff8a, [0, 0, 0], 0.06, null, { parent: g, glow: 3 }), { sp: 0.9, dy: 0.9, dr: 0.2, amp: 0.5 });
  if (s >= 2) for (let i = 0; i < 3; i++) {
    const w = b.p('ico1', 0xffffff, [Math.cos(i * 2.1) * 1.3, y + 1.5 + i * 0.3, Math.sin(i * 2.1) * 1.3], 0.22, null, { glow: 1.2, opacity: 0.5 });
    b.a(w, 'float', { amp: 0.3, sp: 0.8, ph: i });
  }
  if (s >= 3) {
    const sc = b.g([0, y + 0.03, 0]);
    b.a(sc, 'spin', { sp: 0.2 });
    b.p('ring', 0x7fe8c0, [0, 0, 0], [3.0, 1, 3.0], null, { parent: sc, glow: 1.4 });
    around(8, (a) => b.p('leaf', 0x7fe8c0, [Math.cos(a) * 1.3, 0.02, Math.sin(a) * 1.3], [0.2, 0.36, 1], [-90, 0, -a * R2D], { parent: sc, glow: 1.8 }));
  }
  return { yaw, muzzles: [muzzleAt(yaw, [0, 2.75, 0])], noAim: true };
};

// ================================================================ GATLING HIVE: Mecha Bee
M.hive = (b, s, L) => {
  const y = baseMech(b, 0xffc02a, 1.15, L);
  around(7, (a, i) => b.p('hex', i % 2 ? 0xffc02a : 0xe0a020, [Math.cos(a) * 0.62, y + 0.04, Math.sin(a) * 0.62], [0.5, 0.06, 0.5], null, { gloss: true, glow: i % 2 ? 0.6 : 0 }));
  b.p('hex', 0xffc02a, [0, y + 0.04, 0], [0.5, 0.06, 0.5], null, { gloss: true, glow: 0.6 });
  b.p('cyl', 0x3a3d44, [0, y + 0.45, 0], [0.16, 0.8, 0.16]);
  const YEL = 0xffc02a, BLK = 0x1a1a1e, ST = 0x9aa0a8;
  const yaw = b.g([0, y + 1.7, 0]);
  const hov = b.g([0, 0, 0], null, yaw);
  b.a(hov, 'bob', { amp: 0.1, sp: 1.8 });
  b.p('sphere', YEL, [0, 0, 0], [0.95, 0.88, 0.95], null, { parent: hov, gloss: true });
  b.p('torusFat', 0xffe08a, [0, 0, 0.38], [0.7, 0.7, 1.4], null, { parent: hov, soft: true });
  const hd = b.g([0, 0.1, 0.62], null, hov);
  b.p('sphere', BLK, [0, 0, 0], [0.7, 0.62, 0.6], null, { parent: hd, gloss: true });
  for (const sd of [-1, 1]) {
    b.p('hemi', 0x24242c, [sd * 0.27, 0.05, 0.1], [0.32, 0.3, 0.38], [0, 0, sd * -80], { parent: hd, gloss: true });
    b.p('sphere', 0xff3a2a, [sd * 0.3, 0.08, 0.2], 0.07, null, { parent: hd, glow: 2.6 });
    const an = b.g([sd * 0.15, 0.25, 0.15], [-30, 0, sd * -25], hd);
    b.a(an, 'swing', { ax: 'x', amp: 0.2, sp: 2.5, ph: sd });
    b.p('cyl8', BLK, [0, 0.25, 0], [0.03, 0.5, 0.03], null, { parent: an });
    b.p('sphere', YEL, [0, 0.52, 0], 0.07, null, { parent: an, glow: 1.2 });
  }
  const ab = b.g([0, -0.12, -0.3], [-110, 0, 0], hov);
  b.p('capsule', YEL, [0, 0, -0.55], [0.72, 0.85, 0.72], [90, 0, 0], { parent: ab, gloss: true });
  for (const z of [-0.3, -0.6, -0.88]) b.p('torusFat', BLK, [0, 0, z], [0.74, 0.74, 1.2], null, { parent: ab, gloss: true });
  const gun = b.g([0, -1.15, 0.28], null, hov);
  b.p('cyl', ST, [0, 0, -0.1], [0.42, 0.3, 0.42], [90, 0, 0], { parent: gun, gloss: true });
  const sp = b.g([0, 0, 0], null, gun);
  b.a(sp, 'fireSpin', { ax: 'z', sp: 1 });
  const muzzles = [];
  const nb = s >= 2 ? 8 : 6;
  around(nb, (a) => {
    b.p('cyl8', BLK, [Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.35], [0.07, 0.7, 0.07], [90, 0, 0], { parent: sp, gloss: true });
    muzzles.push(muzzleAt(sp, [Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0.72]));
  });
  b.p('torusThin', YEL, [0, 0, 0.62], [0.38, 0.38, 5], null, { parent: sp });
  b.p('cone', BLK, [0, 0, -0.32], [0.2, 0.3, 0.2], [-90, 0, 0], { parent: gun });
  for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) {
    const w = b.g([sd * 0.25, 0.38, -0.1 - k * 0.22], [0, 0, sd * (k ? -10 : 10)], hov);
    b.a(w, 'flap', { ax: 'z', amp: 0.55, sp: 22, ph: sd > 0 ? 0 : 3 });
    b.p('leaf', 0xdff6ff, [sd * 0.45, 0.1, 0], [0.5 - k * 0.12, 0.9 - k * 0.2, 1], [0, 0, sd * -70], { parent: w, glow: 0.8, opacity: 0.55 });
  }
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) b.p('cyl8', BLK, [sd * 0.38, -0.42, 0.25 - k * 0.25], [0.04, 0.45, 0.04], [0, 0, sd * -25], { parent: hov });
  if (s >= 1) for (const sd of [-1, 1]) b.p('box', ST, [sd * 0.42, 0.18, 0], [0.12, 0.42, 0.62], [0, 0, sd * -12], { parent: hov, gloss: true });
  if (s >= 2) {
    b.p('cyl', 0xffb020, [0, 0.55, -0.15], [0.36, 0.42, 0.36], null, { parent: hov, glow: 1.2, opacity: 0.85 });
    b.p('torusThin', ST, [0, 0.55, -0.15], [0.38, 0.38, 5], [90, 0, 0], { parent: hov });
  }
  if (s >= 3) for (const sd of [-1, 1]) {
    const pod = b.g([sd * 0.7, -0.05, 0.1], null, hov);
    b.p('box', ST, [0, 0, 0], [0.22, 0.22, 0.6], null, { parent: pod, gloss: true });
    for (let k = 0; k < 2; k++) b.p('cyl8', 0xd8344a, [0, (k - 0.5) * 0.1, 0.3], [0.06, 0.04, 0.06], [90, 0, 0], { parent: pod, glow: 2 });
  }
  return { yaw, muzzles };
};

// ================================================================ SKYPIERCER SILO: Launch Pad
M.silo = (b, s, L) => {
  const y = baseMech(b, 0xff7a1a, 1.25, L);
  const WH = 0xf6f6f6, OR = 0xd86a2a, DK = 0x24262b, RED = 0xc8282a;
  const yaw = b.g([0, y, 0]);
  b.p('box', 0x5a5e66, [0, 0.15, -0.1], [1.7, 0.3, 1.4], null, { parent: yaw });
  b.p('capsule', OR, [0, 1.75, -0.15], [0.66, 2.0, 0.66], null, { parent: yaw, gloss: true });
  const muzzles = [];
  for (const sd of [-1, 1]) {
    b.p('cyl', WH, [sd * 0.5, 1.45, -0.15], [0.3, 2.2, 0.3], null, { parent: yaw, gloss: true });
    b.p('cone', WH, [sd * 0.5, 2.75, -0.15], [0.3, 0.42, 0.3], null, { parent: yaw, gloss: true });
    b.p('torusThin', RED, [sd * 0.5, 2.3, -0.15], [0.31, 0.31, 5], [90, 0, 0], { parent: yaw });
    b.p('cone', DK, [sd * 0.5, 0.3, -0.15], [0.36, 0.3, 0.36], null, { parent: yaw });
    muzzles.push(muzzleAt(yaw, [sd * 0.5, 3.0, -0.15]));
  }
  muzzles.push(muzzleAt(yaw, [0, 3.0, -0.15]));
  const sh = b.g([0, 1.45, 0.35], null, yaw);
  b.p('capsule', WH, [0, 0, 0], [0.48, 1.55, 0.42], null, { parent: sh, gloss: true });
  b.p('cone', DK, [0, 1.12, 0], [0.42, 0.35, 0.38], null, { parent: sh, gloss: true });
  b.p('box', DK, [0, 0.72, 0.17], [0.3, 0.12, 0.08], null, { parent: sh });
  for (const sd of [-1, 1]) b.p('box', WH, [sd * 0.42, -0.45, 0.02], [0.55, 0.85, 0.05], [0, 0, sd * -32], { parent: sh, gloss: true });
  b.p('box', WH, [0, -0.45, 0.32], [0.05, 0.55, 0.42], null, { parent: sh, gloss: true });
  b.p('box', DK, [0, -0.85, 0.05], [0.42, 0.12, 0.32], null, { parent: sh });
  b.p('box', 0x2a4aa8, [0.1, 0.1, 0.21], [0.12, 0.3, 0.01], null, { parent: sh });
  b.p('box', RED, [-0.1, 0.1, 0.21], [0.08, 0.3, 0.01], null, { parent: sh });
  // launch tower
  const tw = b.g([0.95, 0, -0.75], null, yaw);
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) b.p('box', RED, [x, 1.75, z], [0.07, 3.5, 0.07], null, { parent: tw });
  for (let i = 0; i < 6; i++) {
    b.p('box', RED, [0, 0.3 + i * 0.55, -0.2], [0.42, 0.05, 0.05], [0, 0, i % 2 ? 45 : -45], { parent: tw });
    b.p('box', RED, [0.2, 0.3 + i * 0.55, 0], [0.05, 0.05, 0.42], [i % 2 ? 45 : -45, 0, 0], { parent: tw });
  }
  b.p('box', 0x8a909a, [-0.45, 2.6, 0.3], [0.8, 0.08, 0.12], [0, -35, 0], { parent: tw });
  const bl = b.p('sphere', 0xff3a2a, [0, 3.6, 0], 0.08, null, { parent: tw, glow: 3 });
  b.a(bl, 'pulse', { amp: 0.6, sp: 4 });
  around(8, (a, i) => {
    const p = b.p('sphere', 0xf2f2ee, [Math.cos(a) * 0.95, 0.25 + (i % 2) * 0.1, Math.sin(a) * 0.95 - 0.1], 0.36 + (i % 3) * 0.08, null, { parent: yaw, soft: true, opacity: 0.75 });
    b.a(p, 'pulse', { amp: 0.1, sp: 1.5, ph: i });
  });
  if (s >= 1) {
    const fl = b.g([-1.0, 0, -0.6], null, yaw);
    b.p('box', 0x8a909a, [0, 1.1, 0], [0.08, 2.2, 0.08], null, { parent: fl });
    b.p('box', DK, [0, 2.25, 0.05], [0.36, 0.22, 0.12], [-20, 30, 0], { parent: fl });
    b.p('box', 0xfff6d8, [0, 2.25, 0.12], [0.3, 0.16, 0.01], [-20, 30, 0], { parent: fl, glow: 2.4 });
  }
  if (s >= 2) puffs(b, yaw, [0, 0.4, 0.9], 3, 0xf2f2ee, 0.6);
  if (s >= 3) orbit(b, 2, 2.0, y + 3.3, (g) => {
    b.p('box', 0xd8dde4, [0, 0, 0], [0.18, 0.18, 0.18], null, { parent: g, gloss: true });
    for (const sd of [-1, 1]) b.p('box', 0x1a3a8a, [sd * 0.26, 0, 0], [0.3, 0.02, 0.16], null, { parent: g, gloss: true });
  }, { sp: 0.5, dy: 0.4 });
  return { yaw, muzzles, noAim: true };
};

// ================================================================ CINDER BELLOWS: Fire Drake
M.bellows = (b, s, L) => {
  const y = baseRune(b, 0xff5a14, 1.15, L);
  const RED = 0xb8301a, RED2 = 0x8a1a10, BELLY = 0xf0b050, HORN = 0xf4e4c4;
  b.p('cyl', 0x1a0e0a, [0, y + 0.02, 0], [1.3, 0.04, 1.3]);
  const lv = b.p('cyl', 0xff7a1a, [0, y + 0.03, 0], [0.9, 0.03, 0.9], null, { glow: 2.4 });
  b.a(lv, 'pulse', { amp: 0.06, sp: 3 });
  around(9, (a, i) => b.p('dod', i % 2 ? 0x3a3034 : 0x2a2024, [Math.cos(a) * 0.85, y + 0.12, Math.sin(a) * 0.85], 0.28 + (i % 3) * 0.08, null, { flat: true }), 0.2);
  const yaw = b.g([0, y, 0]);
  const neck = [[0, 0.35, -0.25, 0.85], [0, 0.9, -0.3, 0.78], [0, 1.42, -0.2, 0.7], [0, 1.85, 0.02, 0.64], [0, 2.15, 0.32, 0.58]];
  const nk = b.g([0, 0, 0], null, yaw);
  b.a(nk, 'swing', { ax: 'x', amp: 0.04, sp: 1.2 });
  neck.forEach(([x, yy, z, sz], i) => {
    b.p('sphere', i % 2 ? RED : RED2, [x, yy, z], [sz, sz * 0.9, sz], null, { parent: nk, gloss: true });
    b.p('box', BELLY, [0, yy - 0.05, z + sz * 0.42], [sz * 0.55, sz * 0.3, 0.08], [-10, 0, 0], { parent: nk });
    b.p('cone', HORN, [0, yy + sz * 0.4, z - sz * 0.35], [0.12, 0.32, 0.12], [-30, 0, 0], { parent: nk });
  });
  const head = b.g([0, 2.35, 0.62], null, nk);
  b.a(head, 'swing', { ax: 'y', amp: 0.08, sp: 0.8 });
  b.p('sphere', RED, [0, 0, 0], [0.82, 0.62, 0.9], null, { parent: head, gloss: true });
  b.p('box', RED, [0, 0.02, 0.5], [0.56, 0.32, 0.62], null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) {
    b.p('sphere', 0xffe066, [sd * 0.28, 0.16, 0.25], [0.12, 0.08, 0.06], null, { parent: head, glow: 2.6 });
    b.p('box', RED2, [sd * 0.28, 0.25, 0.25], [0.18, 0.05, 0.08], [0, 0, sd * -15], { parent: head });
    b.p('cone', HORN, [sd * 0.24, 0.3, -0.3], [0.14, 0.62, 0.14], [-120, 0, sd * 18], { parent: head });
    if (s >= 1) b.p('cone', HORN, [sd * 0.4, 0.08, -0.25], [0.09, 0.36, 0.09], [-110, 0, sd * 50], { parent: head });
    b.p('sphere', 0x1a0a0a, [sd * 0.12, 0.12, 0.8], 0.04, null, { parent: head });
  }
  const jaw = b.g([0, -0.18, 0.1], [20, 0, 0], head);
  b.a(jaw, 'fireSwing', { ax: 'x', amp: 0.25 });
  b.p('box', RED2, [0, -0.05, 0.42], [0.5, 0.12, 0.6], null, { parent: jaw, gloss: true });
  around(6, (a, i) => b.p('cone', HORN, [-0.2 + i * 0.08, 0.04, 0.55 + (i % 2) * 0.1], [0.05, 0.12, 0.05], null, { parent: jaw }), 0);
  const fire = b.g([0, -0.08, 0.6], null, head);
  b.a(fire, 'firePulse', { amp: 1.4 });
  b.p('sphere', 0xffb347, [0, 0, 0], 0.18, null, { parent: fire, glow: 3 });
  b.p('cone', 0xff7a1a, [0, 0, 0.3], [0.18, 0.4, 0.18], [90, 0, 0], { parent: fire, glow: 2.6 });
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.55, 0.4, -0.45], [0, sd * 20, sd * -30], yaw);
    b.a(w, 'flap', { ax: 'z', amp: 0.12, sp: 1.1, ph: sd > 0 ? 0 : 3.1 });
    const ws = s >= 2 ? 1.25 : 1;
    b.p('cyl8', RED2, [sd * 0.5 * ws, 0.75 * ws, 0], [0.07, 1.6 * ws, 0.07], [0, 0, sd * -30], { parent: w });
    for (let i = 0; i < 3; i++) b.p('leaf', 0xd84a2a, [sd * (0.45 + i * 0.25) * ws, (0.6 - i * 0.1) * ws, 0], [0.45 * ws, (1.2 - i * 0.2) * ws, 1], [0, 0, sd * (-15 - i * 22)], { parent: w, opacity: 0.85, glow: 0.4 });
    const cl = b.g([sd * 0.5, 0.15, 0.55], null, yaw);
    b.p('sphere', RED, [0, 0, 0], [0.32, 0.22, 0.32], null, { parent: cl, gloss: true });
    around(3, (a) => b.p('cone', HORN, [Math.cos(a * 0.6) * 0.12, -0.05, 0.16], [0.05, 0.18, 0.05], [100, 0, 0], { parent: cl }), -0.6);
  }
  for (let i = 0; i < 5; i++) {
    const e = b.p('ico1', 0xff7a1a, [Math.cos(i * 1.3) * 0.8, y + 0.6 + i * 0.4, Math.sin(i * 1.3) * 0.8], 0.07, null, { glow: 3 });
    b.a(e, 'float', { amp: 0.3, sp: 1.5 + i * 0.2, ph: i });
  }
  if (s >= 3) {
    const cr = b.g([0, 0.35, -0.05], null, head);
    around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.22, 0.1, Math.sin(a) * 0.22 - 0.05], [0.07, 0.24, 0.07], null, { parent: cr, gloss: true }));
  }
  return { yaw, muzzles: [muzzleAt(head, [0, -0.08, 1.0])] };
};

// ================================================================ BUZZSAW THRESHER: Gear Scarab
M.thresher = (b, s, L) => {
  const y = baseMech(b, GOLD, 1.15, L);
  const GD = 0xffcf4a, GD2 = 0xc8962a, LAP = 0x2a4ab8, DK = 0x2a2420, ST = 0xd8dde4;
  b.p('cyl', 0xe8c890, [0, y + 0.02, 0], [2.0, 0.04, 2.0]);
  const yaw = b.g([0, y + 0.55, 0]);
  const bd = b.g([0, 0, 0], null, yaw);
  b.a(bd, 'bob', { amp: 0.04, sp: 2.2 });
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
    const lg = b.g([sd * 0.45, -0.05, 0.4 - k * 0.42], [0, 0, sd * -35], bd);
    b.a(lg, 'swing', { ax: 'x', amp: 0.15, sp: 4, ph: k + (sd > 0 ? 1.5 : 0) });
    b.p('cyl8', DK, [sd * 0.25, 0, 0], [0.07, 0.5, 0.07], [0, 0, 90], { parent: lg });
    b.p('cyl8', DK, [sd * 0.5, -0.25, 0], [0.06, 0.5, 0.06], [0, 0, sd * 20], { parent: lg });
  }
  b.p('hemi', GD, [0, 0.05, -0.15], [1.45, 0.75, 1.9], null, { parent: bd, gloss: true });
  b.p('box', DK, [0, 0.42, -0.15], [0.04, 0.04, 1.8], null, { parent: bd });
  if (s >= 1) around(6, (a, i) => b.p('box', LAP, [Math.cos(a) * 0.45, 0.32, Math.sin(a) * 0.6 - 0.15], [0.14, 0.04, 0.2], [0, -a * R2D, 0], { parent: bd, gloss: true }), 0.5);
  const wsp = s >= 2 ? 1.2 : 1;
  for (const sd of [-1, 1]) {
    const el = b.g([sd * 0.15, 0.42, 0.25], [0, sd * 12, sd * -40], bd);
    b.p('sphere', GD2, [sd * 0.4, 0, -0.45], [0.7, 0.12, 1.3], null, { parent: el, gloss: true });
    const sw = b.g([sd * 0.85, 0.35, -0.45], [0, 0, sd * -30], bd);
    const g = b.g([0, 0, 0], [90, 0, 0], sw);
    b.a(g, 'spin', { ax: 'z', sp: sd * 10 });
    b.p('gear', ST, [0, 0, 0], [1.1 * wsp, 1.1 * wsp, 0.06], null, { parent: g, gloss: true });
    b.p('cyl', GD, [0, 0, 0], [0.24, 0.1, 0.24], [90, 0, 0], { parent: g, gloss: true });
  }
  const hd = b.g([0, 0.05, 0.92], null, bd);
  b.p('sphere', GD, [0, 0, 0], [0.78, 0.42, 0.56], null, { parent: hd, gloss: true });
  for (const sd of [-1, 1]) b.p('sphere', 0x7fe8ff, [sd * 0.26, 0.06, 0.2], 0.07, null, { parent: hd, glow: 2.6 });
  b.p('cone', GD2, [0, 0.3, 0.2], [0.14, 0.5, 0.14], [25, 0, 0], { parent: hd, gloss: true });
  const sun = b.g([0, 0.72, 0.35], null, hd);
  b.p('cyl', 0xff9a2a, [0, 0, 0], [0.42, 0.06, 0.42], [90, 0, 0], { parent: sun, glow: 2.2 });
  b.p('torusThin', 0xd8344a, [0, 0, 0], [0.46, 0.46, 6], null, { parent: sun });
  const saw = b.g([0, -0.08, 0.38], null, hd);
  b.a(saw, 'fireSpin', { ax: 'y', sp: 1 });
  b.a(saw, 'spin', { sp: 6 });
  b.p('gear', ST, [0, 0, 0], [0.5, 0.5, 0.05], [90, 0, 0], { parent: saw, gloss: true });
  for (const sd of [-1, 1]) b.p('cone', DK, [sd * 0.2, -0.05, 0.3], [0.06, 0.3, 0.06], [80, 0, sd * 20], { parent: hd });
  if (s >= 2) for (const sd of [-1, 1]) {
    const pz = b.g([sd * 1.25, y, -0.9]);
    b.p('pyr', 0xe8c890, [0, 0.35, 0], [0.8, 0.7, 0.8], null, { parent: pz, flat: true });
    b.p('pyr', GD, [0, 0.66, 0], [0.18, 0.12, 0.18], null, { parent: pz, gloss: true });
  }
  if (s >= 3) {
    const hg = b.g([0, y + 0.06, 0]);
    b.a(hg, 'spin', { sp: 0.2 });
    around(16, (a, i) => b.p('box', i % 2 ? GD : LAP, [Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5], [0.16, 0.02, 0.22], [0, -a * R2D, 0], { parent: hg, glow: 1.6 }));
  }
  return { yaw, muzzles: [muzzleAt(saw, [0, 0, 0.1])] };
};

// ================================================================ COMET ARCHER: Moon Centaur
M.archer = (b, s, L) => {
  const y = baseRune(b, 0x9fb8ff, 1.15, L);
  const BODY = 0xdfe4f0, DK = 0x3a3f6a, MANE = 0x9fd0ff, STAR = 0xc0a0ff;
  const yaw = b.g([0, y, 0]);
  const hb = b.g([0, 0, -0.2], null, yaw);
  b.p('capsule', BODY, [0, 1.05, -0.25], [0.78, 1.15, 0.72], [90, 0, 0], { parent: hb, gloss: true });
  for (const [x, z, k] of [[-0.24, 0.25, 0], [0.24, 0.25, 1], [-0.24, -0.78, 2], [0.24, -0.78, 3]]) {
    const lg = b.g([x, 0.85, z], null, hb);
    if (k === 1) b.a(lg, 'fidget', { ax: 'x', amp: -0.6, r: 3.5, dur: 0.7 });
    b.p('cyl', BODY, [0, -0.4, 0], [0.16, 0.8, 0.16], null, { parent: lg, gloss: true });
    b.p('cyl', DK, [0, -0.82, 0.02], [0.2, 0.08, 0.22], null, { parent: lg });
  }
  const tl = b.g([0, 1.2, -0.92], [-40, 0, 0], hb);
  b.a(tl, 'swing', { ax: 'z', amp: 0.2, sp: 1.6 });
  for (let i = 0; i < 6; i++) b.p('sphere', i % 2 ? MANE : STAR, [0, -i * 0.16, -i * 0.05], 0.16 - i * 0.015, null, { parent: tl, glow: 1.8, opacity: 0.85 });
  const R = orbMan(b, yaw, { s: 0.8, col: BODY, limb: BODY, chest: 0xc8d0ff, hand: DK, legs: false, arm: [[-90, 0, -15], [-80, 0, 20]], eye: { iris: 0x9fd0ff } });
  R.root.position.set(0, 0.42, 0.25);
  for (let i = 0; i < 7; i++) b.p('blade', i % 2 ? MANE : STAR, [Math.cos(i * 0.5 - 1.5) * 0.3, 0.1 + i * 0.03, -0.25], [0.08, 0.5, 0.06], [-30, 0, (i - 3) * 15], { parent: R.head, glow: 2 });
  const bow = b.g([0, 1.95, 0.95], null, yaw);
  b.p('arc', 0xf4f0e2, [0, 0, 0], [1.7, 1.7, 2.5], [0, -90, -90], { parent: bow, gloss: true, glow: 0.8 });
  b.p('box', MANE, [0, 0, -0.02], [0.015, 1.65, 0.015], null, { parent: bow, glow: 2 });
  const ar = b.g([0, 0, 0.1], null, bow);
  b.a(ar, 'recoil', { ax: 'z', amp: -0.3 });
  b.p('cyl8', 0xc8d0ff, [0, 0, 0.3], [0.03, 0.8, 0.03], [90, 0, 0], { parent: ar });
  const cm = b.p('sphere', 0xe8f4ff, [0, 0, 0.75], 0.11, null, { parent: ar, glow: 3 });
  b.a(cm, 'pulse', { amp: 0.25, sp: 6 });
  for (let i = 1; i <= 3; i++) b.p('sphere', MANE, [0, 0, 0.75 - i * 0.14], 0.09 - i * 0.018, null, { parent: ar, glow: 2.4, opacity: 0.8 });
  if (s >= 1) b.p('sphere', GOLD, [0, 0, 0.12], [0.62, 0.5, 0.42], null, { parent: R.torso, gloss: true, opacity: 0.9 });
  if (s >= 2) {
    const cr = b.g([0, 0.45, 0], null, R.head);
    b.p('arc', GOLD, [0, 0, 0], [0.55, 0.55, 3], [0, 0, 180], { parent: cr, gloss: true, glow: 0.8 });
    b.p('star4', 0xffffff, [0, 0.12, 0], 0.12, null, { parent: cr, glow: 3 });
  }
  if (s >= 3) {
    const ph = b.g([0, y + 3.3, 0]);
    b.a(ph, 'spin', { sp: 0.4 });
    around(6, (a, i) => b.p('sphere', i % 2 ? 0xf4f0e2 : 0x9fb8ff, [Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3], [0.22, 0.22, 0.12 + (i % 3) * 0.06], null, { parent: ph, glow: 1.2 }));
  }
  orbit(b, 4, 1.5, y + 2.6, (g) => b.p('star4', 0xffffff, [0, 0, 0], 0.12, null, { parent: g, glow: 3 }), { sp: -0.8, dy: 0.5 });
  return { yaw, muzzles: [muzzleAt(ar, [0, 0, 0.9])] };
};

// ================================================================ KUNAI SHADE: Kitsune
M.kunai = (b, s, L) => {
  const y = baseWood(b, 0xd8344a, 1.15, L);
  const FUR = 0xf08a3a, WH = 0xfff6ee, FIRE = 0x7fd8ff, RED = 0xd8344a;
  b.p('cyl8', 0x8a8a86, [0, y + 0.12, 0], [1.3, 0.24, 1.3], null, { flat: true });
  const yaw = b.g([0, y + 0.24, 0]);
  const tl = [];
  for (let i = 0; i < 9; i++) {
    const g = b.g([0, 0.55, -0.55], [-28 - Math.abs(i - 4) * 4, 0, (i - 4) * 17], yaw);
    b.a(g, 'swing', { ax: 'z', amp: 0.1, sp: 1.3, ph: i * 0.7 });
    [[0.18, 0.3], [0.5, 0.36], [0.85, 0.34], [1.15, 0.27]].forEach(([yy, r]) => b.p('sphere', FUR, [0, yy, 0], r, null, { parent: g, soft: true }));
    b.p('sphere', WH, [0, 1.38, 0], 0.22, null, { parent: g, soft: true, glow: s >= 3 ? 0.8 : 0 });
    tl.push(g);
  }
  b.p('sphere', FUR, [0, 0.45, -0.2], [1.0, 0.8, 1.1], null, { parent: yaw, soft: true });
  b.p('sphere', WH, [0, 0.95, 0.18], [0.7, 0.85, 0.6], null, { parent: yaw, soft: true });
  for (const sd of [-1, 1]) {
    b.p('cyl', WH, [sd * 0.18, 0.4, 0.35], [0.16, 0.7, 0.16], null, { parent: yaw });
    b.p('sphere', WH, [sd * 0.18, 0.06, 0.42], [0.2, 0.12, 0.26], null, { parent: yaw });
  }
  b.p('torus', RED, [0, 1.25, 0.15], [0.62, 0.55, 2.4], [80, 0, 0], { parent: yaw });
  const bell = b.p('sphere', GOLD, [0, 1.08, 0.45], 0.12, null, { parent: yaw, gloss: true });
  b.a(bell, 'swing', { ax: 'x', amp: 0.2, sp: 2 });
  const head = b.g([0, 1.62, 0.3], null, yaw);
  b.a(head, 'glance', { ax: 'y', amp: 0.4, sp: 0.4, idle: true });
  b.p('sphere', FUR, [0, 0, 0], [0.75, 0.62, 0.68], null, { parent: head, soft: true });
  b.p('sphere', WH, [0, -0.1, 0.22], [0.5, 0.36, 0.4], null, { parent: head, soft: true });
  b.p('cone', WH, [0, -0.1, 0.48], [0.24, 0.36, 0.24], [90, 0, 0], { parent: head });
  b.p('sphere', 0x1a1010, [0, -0.08, 0.66], 0.06, null, { parent: head, gloss: true });
  for (const sd of [-1, 1]) {
    b.p('cone', FUR, [sd * 0.22, 0.42, -0.05], [0.24, 0.45, 0.14], [0, 0, sd * -12], { parent: head });
    b.p('cone', WH, [sd * 0.22, 0.4, 0.0], [0.14, 0.32, 0.06], [0, 0, sd * -12], { parent: head });
    const e = b.g([sd * 0.17, 0.06, 0.3], [0, 0, sd * 15], head);
    b.a(e, 'blink', { r: 4.6 });
    b.p('box', 0xffb020, [0, 0, 0], [0.13, 0.05, 0.02], null, { parent: e, glow: 2.4 });
    b.p('box', RED, [sd * 0.08, 0.1, 0.02], [0.12, 0.025, 0.01], [0, 0, sd * 20], { parent: head, glow: 1.4 });
  }
  b.p('oct', RED, [0, 0.28, 0.3], [0.08, 0.12, 0.02], null, { parent: head, glow: 2 });
  const muzzles = [];
  for (const sd of [-1, 1]) {
    const ff = b.g([sd * 0.45, 1.25, 0.7], null, yaw);
    b.a(ff, 'float', { amp: 0.08, sp: 2, ph: sd });
    b.p('sphere', FIRE, [0, 0, 0], 0.14, null, { parent: ff, glow: 3 });
    flame(b, ff, [0, 0.15, 0], 0.13, FIRE, sd);
    muzzles.push(muzzleAt(ff, [0, 0, 0.15]));
  }
  orbit(b, 3 + s, 1.35, y + 1.0, (g, i) => {
    b.p('sphere', FIRE, [0, 0, 0], 0.1, null, { parent: g, glow: 3 });
    flame(b, g, [0, 0.12, 0], 0.1, FIRE, i);
  }, { sp: 1.1, dy: 0.6, amp: 0.3 });
  if (s >= 1) for (const sd of [-1, 1]) {
    const lx = sd * 1.15;
    b.p('box', 0x8a8a86, [lx, y + 0.3, -0.6], [0.26, 0.6, 0.26]);
    b.p('box', 0x8a8a86, [lx, y + 0.68, -0.6], [0.42, 0.1, 0.42]);
    b.p('box', 0xffd27a, [lx, y + 0.82, -0.6], [0.2, 0.18, 0.2], null, { glow: 2.2 });
    b.p('pyr', 0x6a6a66, [lx, y + 1.0, -0.6], [0.48, 0.24, 0.48]);
  }
  if (s >= 2) {
    const rp = b.g([0, y + 0.3, 0]);
    b.p('torusFat', 0xe8d8a8, [0, 0, 0], [2.6, 2.6, 0.8], [90, 0, 0], { parent: rp });
    around(8, (a, i) => b.p('box', 0xffffff, [Math.cos(a) * 1.3, -0.15, Math.sin(a) * 1.3], [0.12, 0.26, 0.02], [0, -a * R2D + 90, i % 2 ? 15 : -15], { parent: rp }));
  }
  return { yaw, muzzles };
};

// ================================================================ HARPOON BALLISTA: Narwhal Cannon
M.ballista = (b, s, L) => {
  const y = basePlat(b, 0x2a8ad8, 1.2, L);
  const NW = 0x8a9ab4, SPOT = 0x5a6a84, BELLY = 0xe8ecf2, TUSK = 0xf4efe2;
  b.p('cyl', 0x2a7ad8, [0, y + 0.03, 0], [2.1, 0.06, 2.1], null, { gloss: true, opacity: 0.85 });
  for (let i = 0; i < 2; i++) {
    const w = b.p('torusThin', 0xdff6ff, [0, y + 0.07, 0], [1.2 + i * 0.6, 1.2 + i * 0.6, 4], [90, 0, 0], { glow: 1.2 });
    b.a(w, 'pulse', { amp: 0.12, sp: 2, ph: i * 1.6 });
  }
  around(5, (a, i) => b.p('dod', 0x6a6a66, [Math.cos(a) * 1.15, y + 0.12, Math.sin(a) * 1.15], 0.22 + (i % 3) * 0.07, null, { flat: true }), 0.4);
  const yaw = b.g([0, y, 0]);
  const bob = b.g([0, 0, 0], null, yaw);
  b.a(bob, 'bob', { amp: 0.06, sp: 1.3 });
  const body = b.g([0, 0.6, 0], null, bob);
  b.a(body, 'recoil', { ax: 'z', amp: 0.3 });
  b.p('capsule', NW, [0, 0, -0.2], [0.95, 1.75, 0.9], [90, 0, 0], { parent: body, gloss: true });
  b.p('capsule', BELLY, [0, -0.2, -0.15], [0.75, 1.5, 0.55], [90, 0, 0], { parent: body });
  for (let i = 0; i < 9; i++) b.p('sphere', SPOT, [Math.cos(i * 1.9) * 0.28, 0.4, -0.9 + i * 0.18], [0.1, 0.03, 0.08], null, { parent: body });
  for (const sd of [-1, 1]) {
    eyeball(b, body, [sd * 0.42, 0.08, 0.5], 0.06, 0x1a1a24, { white: 0x1a1a24, irisGlow: 0 });
    const fl = b.g([sd * 0.42, -0.2, 0.15], [0, 0, sd * -30], body);
    b.a(fl, 'swing', { ax: 'z', amp: 0.2, sp: 1.6, ph: sd });
    b.p('leaf', NW, [sd * 0.25, 0, 0], [0.28, 0.5, 1], [-90, 0, sd * -90], { parent: fl });
  }
  const tail = b.g([0, 0.05, -1.25], null, body);
  b.a(tail, 'swing', { ax: 'x', amp: 0.2, sp: 1.4 });
  for (const sd of [-1, 1]) b.p('leaf', NW, [sd * 0.3, 0, -0.15], [0.45, 0.7, 1], [-90, 0, sd * -60], { parent: tail });
  const tk = b.g([0, 0.05, 0.6], null, body);
  b.p('cone', TUSK, [0, 0, 1.0], [0.16, 2.0, 0.16], [90, 0, 0], { parent: tk, gloss: true });
  for (let i = 0; i < 8; i++) b.p('torusThin', 0xd8d0c0, [0, 0, 0.15 + i * 0.22], [0.15 - i * 0.017, 0.15 - i * 0.017, 6], [0, 0, i * 40], { parent: tk });
  if (s >= 1) {
    for (const z of [-0.55, 0.15]) b.p('torusThin', 0x6a3a1a, [0, 0, z], [0.98, 0.94, 6], null, { parent: body });
    b.p('box', 0x8a5a34, [0, 0.47, -0.2], [0.45, 0.06, 0.5], null, { parent: body });
    puffs(b, body, [0, 0.6, 0.2], 3, 0xdff6ff, 0.55);
  }
  if (s >= 2) for (let i = 0; i < 3; i++) {
    const h = b.g([-0.15 + i * 0.15, 0.55, -0.35], [90, 0, 0], body);
    b.p('cyl8', 0x6a6a72, [0, 0, 0], [0.04, 0.8, 0.04], null, { parent: h });
    b.p('cone', 0xd8dde4, [0, 0.45, 0], [0.1, 0.18, 0.1], null, { parent: h, gloss: true });
  }
  if (s >= 3) {
    const fp = b.g([0, 0.55, -0.6], null, body);
    b.p('cyl8', 0x4a3020, [0, 0.4, 0], [0.04, 0.8, 0.04], null, { parent: fp });
    const fl = b.g([0, 0.75, 0], null, fp);
    b.a(fl, 'swing', { ax: 'y', amp: 0.3, sp: 1.5 });
    b.p('box', 0x14141a, [0, 0, -0.2], [0.02, 0.26, 0.38], null, { parent: fl });
    b.p('sphere', 0xffffff, [0.02, 0, -0.2], 0.06, null, { parent: fl });
    around(6, (a) => b.p('hemi', 0xd8d0c0, [Math.cos(a) * 0.35, -0.05, -0.9 + Math.sin(a) * 0.2], [0.08, 0.06, 0.08], null, { parent: body }));
  }
  return { yaw, muzzles: [muzzleAt(tk, [0, 0, 2.05])] };
};

// ================================================================ CRYO BATTERY: Snow Globe
M.cryo = (b, s, L) => {
  const y = basePlat(b, 0x9fe0ff, 1.15, L);
  b.p('cyl', 0x6a3a1a, [0, y + 0.3, 0], [1.9, 0.6, 1.9], null, { gloss: true });
  b.p('torusThin', GOLD, [0, y + 0.6, 0], [1.92, 1.92, 5], [90, 0, 0], { gloss: true });
  b.p('torusThin', GOLD, [0, y + 0.05, 0], [1.92, 1.92, 5], [90, 0, 0], { gloss: true });
  b.p('box', GOLD, [0, y + 0.3, 0.94], [0.5, 0.2, 0.04], null, { gloss: true });
  const yaw = b.g([0, y + 0.6, 0]);
  b.p('sphere', 0xdff6ff, [0, 1.0, 0], 2.1, null, { parent: yaw, gloss: true, opacity: 0.22 });
  b.p('cyl', 0xffffff, [0, 0.33, 0], [1.62, 0.08, 1.62], null, { parent: yaw });
  const houses = [[-0.35, 0.1, 0xd8344a], [0.3, -0.25, 0x2a6ae0], [0.05, 0.4, 0xf0b030]];
  if (s >= 1) houses.push([-0.3, -0.4, 0x2fb86a]);
  houses.forEach(([x, z, c], i) => {
    const hz = b.g([x, 0.37, z], [0, i * 40, 0], yaw);
    b.p('box', c, [0, 0.12, 0], [0.24, 0.24, 0.22], null, { parent: hz });
    b.p('pyr', 0xffffff, [0, 0.32, 0], [0.32, 0.18, 0.3], null, { parent: hz });
    b.p('box', 0xffe08a, [0, 0.12, 0.115], [0.06, 0.08, 0.01], null, { parent: hz, glow: 2.4 });
  });
  for (const [x, z] of [[0.45, 0.25], [-0.55, -0.1], [0.1, -0.55]]) {
    b.p('cone', 0x1f6a3a, [x, 0.6, z], [0.24, 0.5, 0.24], null, { parent: yaw });
    b.p('cone', 0xffffff, [x, 0.8, z], [0.12, 0.16, 0.12], null, { parent: yaw });
  }
  const ch = b.g([0.35, 0.37, 0.4], null, yaw);
  b.p('box', 0xf4efe2, [0, 0.18, 0], [0.18, 0.36, 0.18], null, { parent: ch });
  b.p('cone', 0x6a6a72, [0, 0.48, 0], [0.16, 0.3, 0.16], null, { parent: ch });
  if (s >= 2) {
    const sm = b.g([-0.05, 0.37, -0.15], null, yaw);
    b.p('sphere', 0xffffff, [0, 0.1, 0], 0.2, null, { parent: sm });
    b.p('sphere', 0xffffff, [0, 0.26, 0], 0.14, null, { parent: sm });
    b.p('cone', 0xff8a2a, [0, 0.26, 0.08], [0.03, 0.08, 0.03], [90, 0, 0], { parent: sm });
  }
  for (let i = 0; i < 12; i++) {
    const f = b.p('sphere', 0xffffff, [Math.cos(i * 2.4) * (0.2 + (i % 4) * 0.13), 0.7 + (i % 5) * 0.22, Math.sin(i * 2.4) * (0.2 + (i % 4) * 0.13)], 0.04, null, { parent: yaw, glow: 1.2 });
    b.a(f, 'float', { amp: 0.18, sp: 0.8 + (i % 3) * 0.2, ph: i });
  }
  const sw = b.g([0, 1.0, 0], null, yaw);
  b.a(sw, 'spin', { sp: 1.2 });
  around(6, (a) => b.p('flake', 0xffffff, [Math.cos(a) * 0.6, Math.sin(a * 2) * 0.2, Math.sin(a) * 0.6], 0.12, null, { parent: sw, glow: 1.6 }));
  const key = b.g([0, 0.3, -1.02], null, yaw);
  b.a(key, 'spin', { ax: 'z', sp: 1.5 });
  b.p('cyl', GOLD, [0, 0, -0.1], [0.08, 0.2, 0.08], [90, 0, 0], { parent: key, gloss: true });
  for (const sd of [-1, 1]) b.p('torusThin', GOLD, [sd * 0.14, 0, -0.22], [0.2, 0.2, 8], null, { parent: key, gloss: true });
  around(6, (a, i) => b.p('oct', 0xbfe8ff, [Math.cos(a) * 1.1, y + 0.25, Math.sin(a) * 1.1], [0.16, 0.5 + (i % 2) * 0.2, 0.16], [0, 0, (i % 2 ? 1 : -1) * 15], { gloss: true, glow: 0.6 }), 0.3);
  if (s >= 3) {
    const au = b.g([0, 2.4, 0], null, yaw);
    b.a(au, 'spin', { sp: 0.4 });
    for (let i = 0; i < 2; i++) b.p('torusThin', i ? 0x7fffc0 : 0xc07fff, [0, i * 0.15, 0], [1.6 - i * 0.3, 1.6 - i * 0.3, 8], [90 + i * 10, 0, 0], { parent: au, glow: 1.8, opacity: 0.6 });
    const cr = b.g([0, 2.12, 0], null, yaw);
    b.p('torusFat', GOLD, [0, 0, 0], [0.42, 0.42, 1.5], [90, 0, 0], { parent: cr, gloss: true });
    around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.21, 0.12, Math.sin(a) * 0.21], [0.07, 0.18, 0.07], null, { parent: cr, gloss: true }));
  }
  return { yaw, muzzles: [muzzleAt(yaw, [0, 2.15, 0])] };
};

// ================================================================ THUNDER GONG: Thunderbird Totem
M.gong = (b, s, L) => {
  const y = baseWood(b, 0x2a8ad8, 1.15, L);
  const RED = 0xc8402a, TEAL = 0x2a9a8a, YEL = 0xf0b030, BLK = 0x1a1a1e, WH = 0xf4efe2;
  const yaw = b.g([0, y, 0]);
  [[RED, 0.45], [TEAL, 1.2], [YEL, 1.95]].forEach(([c, yy], i) => {
    b.p('cyl8', c, [0, yy, 0], [0.92, 0.72, 0.92], null, { parent: yaw, flat: true });
    b.p('cyl8', BLK, [0, yy + 0.38, 0], [0.98, 0.05, 0.98], null, { parent: yaw });
    for (const sd of [-1, 1]) {
      b.p('box', WH, [sd * 0.18, yy + 0.1, 0.44], [0.2, 0.14, 0.04], null, { parent: yaw });
      b.p('box', BLK, [sd * 0.18, yy + 0.1, 0.46], [0.08, 0.1, 0.02], null, { parent: yaw });
      if (i === 1) b.p('box', TEAL, [sd * 0.62, yy + 0.05, 0], [0.4, 0.3, 0.1], [0, 0, sd * -20], { parent: yaw, flat: true });
    }
    if (i === 0) b.p('box', BLK, [0, yy - 0.18, 0.45], [0.35, 0.08, 0.04], null, { parent: yaw });
    if (i === 1) b.p('cone', YEL, [0, yy - 0.05, 0.55], [0.16, 0.35, 0.16], [100, 0, 0], { parent: yaw });
    if (i === 2) b.p('box', RED, [0, yy - 0.16, 0.46], [0.25, 0.12, 0.06], null, { parent: yaw });
  });
  const bird = b.g([0, 2.75, 0], null, yaw);
  b.a(bird, 'bob', { amp: 0.05, sp: 1.6 });
  b.p('sphere', RED, [0, 0, 0], [0.7, 0.62, 0.85], null, { parent: bird, flat: true });
  const hd = b.g([0, 0.4, 0.3], null, bird);
  b.p('sphere', TEAL, [0, 0, 0], [0.48, 0.45, 0.45], null, { parent: hd, flat: true });
  b.p('cone', YEL, [0, -0.06, 0.32], [0.14, 0.34, 0.14], [110, 0, 0], { parent: hd });
  for (const sd of [-1, 1]) {
    b.p('box', WH, [sd * 0.15, 0.08, 0.2], [0.12, 0.08, 0.04], null, { parent: hd, glow: s >= 3 ? 1.6 : 0 });
    b.p('box', BLK, [sd * 0.15, 0.08, 0.22], [0.05, 0.05, 0.02], null, { parent: hd });
  }
  around(5, (a, i) => b.p('blade', i % 2 ? RED : YEL, [(i - 2) * 0.08, 0.28, -0.1], [0.08, 0.36, 0.04], [-30, 0, (i - 2) * -15], { parent: hd }), 0);
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.3, 0.1, 0], [0, 0, sd * -10], bird);
    b.a(w, 'flap', { ax: 'z', amp: 0.35, sp: 1.6, ph: sd > 0 ? 0 : 3.14 });
    for (let k = 0; k < 5; k++) b.p('box', [RED, BLK, WH, TEAL, RED][k], [sd * (0.25 + k * 0.24), 0.05 - k * 0.04, -k * 0.03], [0.26, 0.12, 0.62 - k * 0.07], [0, 0, sd * -k * 4], { parent: w, flat: true });
    const bo = b.g([sd * 0.9, -0.45, 0], null, w);
    b.a(bo, 'pulse', { amp: 0.7, sp: 6, ph: sd });
    for (let k = 0; k < 2; k++) b.p('blade', 0xfff2a0, [k ? 0.06 : -0.06, -k * 0.35, 0], [0.07, 0.42, 0.07], [0, 0, k ? 25 : -25], { parent: bo, glow: 3 });
  }
  around(5, (a, i) => b.p('box', [RED, BLK, WH, TEAL, YEL][i], [Math.cos(a) * 0.3, -0.1, -0.45 + Math.sin(a) * 0.1], [0.12, 0.08, 0.42], [0, (a - Math.PI / 2) * R2D * 0.5, 0], { parent: bird }), Math.PI);
  for (let i = 0; i < 3; i++) {
    const r = b.p('ring', i % 2 ? 0xfff2a0 : 0x7fd8ff, [0, y + 0.05 + i * 0.004, 0], [2.2 + i * 0.6, 1, 2.2 + i * 0.6], null, { glow: 1.6 });
    b.a(r, 'pulse', { amp: 0.15, sp: 2, ph: i * 1.4 });
  }
  if (s >= 2) for (const sd of [-1, 1]) {
    const cl = b.g([sd * 1.2, 3.4, -0.4]);
    b.a(cl, 'bob', { amp: 0.12, sp: 0.8, ph: sd });
    for (let i = 0; i < 4; i++) b.p('sphere', i % 2 ? 0x6a7694 : 0x8a96b4, [Math.cos(i * 1.7) * 0.3, Math.sin(i) * 0.1, Math.sin(i * 1.7) * 0.2], 0.32 + (i % 2) * 0.1, null, { parent: cl, soft: true });
  }
  if (s >= 1) for (const sd of [-1, 1]) b.p('cyl8', 0x8a5a34, [sd * 0.95, y + 0.6, -0.4], [0.1, 1.2, 0.1]);
  return { yaw, muzzles: [muzzleAt(bird, [0, 0, 0])], noAim: true };
};

// ================================================================ TAR PITCHER: Witch's Cauldron
M.tarpit = (b, s, L) => {
  const y = baseWood(b, 0x6a2a8a, 1.15, L);
  const LEG = 0xf0b040, BLK = 0x1a1a20, TAR = 0x2a3a1a, GR = 0x8aff5a;
  const yaw = b.g([0, y, 0]);
  for (const sd of [-1, 1]) {
    const lg = b.g([sd * 0.38, 0, 0], null, yaw);
    b.a(lg, 'swing', { ax: 'x', amp: 0.12, sp: 2.2, ph: sd > 0 ? 0 : 3.1 });
    b.p('cyl8', LEG, [0, 0.35, 0], [0.09, 0.65, 0.09], [0, 0, sd * 8], { parent: lg });
    b.p('capsule', 0xe8d8c8, [sd * 0.05, 0.75, -0.05], [0.2, 0.2, 0.2], [20, 0, 0], { parent: lg, soft: true });
    for (const t of [-25, 0, 25]) b.p('cone', LEG, [Math.sin(t / R2D) * 0.12, 0.04, Math.cos(t / R2D) * 0.12], [0.05, 0.24, 0.05], [90, t, 0], { parent: lg });
    b.p('cone', LEG, [0, 0.04, -0.12], [0.05, 0.16, 0.05], [-90, 0, 0], { parent: lg });
  }
  const pot = b.g([0, 1.35, 0], null, yaw);
  b.a(pot, 'bob', { amp: 0.04, sp: 2.2 });
  b.p('sphere', BLK, [0, 0, 0], [1.6, 1.25, 1.6], null, { parent: pot, gloss: true });
  b.p('torus', 0x2a2a30, [0, 0.42, 0], [1.32, 1.32, 3], [90, 0, 0], { parent: pot, gloss: true });
  for (const sd of [-1, 1]) b.p('torusThin', 0x3a3a40, [sd * 0.82, 0.15, 0], [0.3, 0.3, 6], [0, 90, 0], { parent: pot });
  const tar = b.p('cyl', TAR, [0, 0.42, 0], [1.2, 0.04, 1.2], null, { parent: pot, glow: 0.6 });
  b.a(tar, 'pulse', { amp: 0.03, sp: 2 });
  for (let i = 0; i < 4; i++) {
    const bb = b.p('hemi', GR, [Math.cos(i * 1.7) * 0.3, 0.44, Math.sin(i * 1.7) * 0.3], 0.14, null, { parent: pot, glow: 1.8 });
    b.a(bb, 'pulse', { amp: 0.5, sp: 3 + i, ph: i });
  }
  puffs(b, pot, [0, 0.8, 0], 4, 0x7aff5a, 0.4);
  const arm = b.g([0.75, 0.35, -0.15], [50, 0, 0], pot);
  b.a(arm, 'fireSwing', { ax: 'x', amp: -1.5 });
  b.p('cyl8', 0x6a3a1a, [0, 0, 0.6], [0.08, 1.3, 0.08], [90, 0, 0], { parent: arm });
  const ld = b.g([0, 0.1, 1.25], null, arm);
  b.p('hemi', 0x6a6a72, [0, -0.05, 0], [0.4, 0.26, 0.4], [180, 0, 0], { parent: ld, gloss: true });
  b.p('sphere', GR, [0, 0.0, 0], [0.32, 0.1, 0.32], null, { parent: ld, glow: 1.6 });
  const hat = b.g([0, 2.55, -0.1], [-8, 0, 10], yaw);
  b.a(hat, 'bob', { amp: 0.1, sp: 1.2 });
  b.p('cyl', 0x3a1a5a, [0, 0, 0], [1.2, 0.04, 1.2], null, { parent: hat });
  b.p('cone', 0x3a1a5a, [0, 0.5, 0], [0.6, 1.0, 0.6], null, { parent: hat });
  b.p('cyl', 0xd8a030, [0, 0.12, 0], [0.62, 0.1, 0.62], null, { parent: hat });
  const br = b.g([-0.95, 0, 0.35], [0, 0, 18], yaw);
  b.p('cyl8', 0x6a3a1a, [0, 0.8, 0], [0.05, 1.6, 0.05], null, { parent: br });
  b.p('cone', 0xc8a050, [0, 0.18, 0], [0.3, 0.45, 0.3], [180, 0, 0], { parent: br });
  if (s >= 2) orbit(b, 3, 1.4, y + 1.8, (g, i) => {
    b.p('sphere', [0xff4a8a, 0x7aff5a, 0x7fd8ff][i], [0, 0, 0], 0.16, null, { parent: g, glow: 1.6 });
    b.p('cyl', 0xdff6ff, [0, 0.15, 0], [0.07, 0.12, 0.07], null, { parent: g, opacity: 0.6 });
  }, { sp: 0.9, dy: 0.4 });
  if (s >= 3) orbit(b, 3, 1.7, y + 2.6, (g) => {
    b.p('sphere', BLK, [0, 0, 0], 0.1, null, { parent: g });
    for (const sd of [-1, 1]) {
      const w = b.g([sd * 0.05, 0, 0], null, g);
      b.a(w, 'flap', { ax: 'z', amp: 0.6, sp: 12, ph: sd > 0 ? 0 : 3 });
      b.p('leaf', BLK, [sd * 0.16, 0, 0], [0.16, 0.3, 1], [0, 0, sd * -80], { parent: w });
    }
  }, { sp: 1.4, dy: 0.3 });
  if (s >= 1) around(5, (a, i) => b.p('hemi', GR, [Math.cos(a) * 1.1, y + 0.02, Math.sin(a) * 1.1], [0.3, 0.06, 0.3], null, { glow: 0.8, opacity: 0.7 }), 0.6);
  return { yaw, muzzles: [muzzleAt(ld, [0, 0.15, 0])] };
};

// ================================================================ BELLHAMMER PALADIN: Minotaur Gladiator
M.paladin = (b, s, L) => {
  const y = baseRune(b, 0xc8962a, 1.15, L);
  const FUR = 0x6a4030, FUR2 = 0x4a2a20, HORN = 0xf4e4c4, BRZ = 0xc8822a;
  b.p('cyl', 0xe8d0a0, [0, y + 0.02, 0], [2.0, 0.04, 2.0]);
  const yaw = b.g([0, y, 0]);
  const R = orbMan(b, yaw, { s: 1.05, bulk: 1.25, col: FUR, limb: FUR2, foot: 0x2a1a14, chest: 0x7a4a36, hand: FUR2, arm: [[-150, 0, -20], [-150, 0, 20]], eye: { iris: 0xff3a2a, lidTilt: -15 } });
  b.p('box', 0xb88a6a, [0, -0.15, 0.4], [0.5, 0.36, 0.32], null, { parent: R.head });
  for (const sd of [-1, 1]) {
    b.p('sphere', 0x2a1a14, [sd * 0.1, -0.15, 0.57], 0.05, null, { parent: R.head });
    b.p('cone', HORN, [sd * 0.5, 0.25, 0], [0.18, 0.62, 0.18], [0, 0, sd * -70], { parent: R.head, gloss: true });
    b.p('cone', HORN, [sd * 0.78, 0.55, 0], [0.12, 0.4, 0.12], [0, 0, sd * -15], { parent: R.head, gloss: true });
    b.p('leaf', FUR2, [sd * 0.42, 0.05, -0.05], [0.2, 0.32, 1], [0, sd * 60, sd * -80], { parent: R.head });
  }
  b.p('torusThin', GOLD, [0, -0.3, 0.55], [0.18, 0.18, 7], null, { parent: R.head, gloss: true });
  b.p('hemi', BRZ, [-0.45, 0.12, 0], [0.62, 0.42, 0.62], [0, 0, 30], { parent: R.torso, gloss: true });
  b.p('torusFat', BRZ, [0, 1.18, 0], [1.0, 0.86, 1.2], [90, 0, 0], { parent: R.up, gloss: true });
  around(8, (a) => b.p('box', 0x5a3a24, [Math.cos(a) * 0.48, 0.92, Math.sin(a) * 0.42], [0.18, 0.42, 0.04], [0, -a * R2D + 90, 0], { parent: R.up }), 0);
  const ax = b.g([0, 2.75, 0.1], null, yaw);
  b.a(ax, 'fireSwing', { ax: 'x', amp: 1.6 });
  b.p('cyl8', 0x5a3a24, [0, 0.5, 0], [0.07, 1.6, 0.07], null, { parent: ax });
  const ah = b.g([0, 1.25, 0], null, ax);
  for (const sd of [-1, 1]) {
    b.p('cyl', 0xd8dde4, [sd * 0.32, 0, 0], [0.62, 0.06, 0.7], [90, 0, 0], { parent: ah, gloss: true });
    b.p('torusThin', BRZ, [sd * 0.32, 0, 0], [0.64, 0.7, 6], null, { parent: ah, gloss: true });
  }
  b.p('sphere', GOLD, [0, 0, 0], 0.16, null, { parent: ah, gloss: true });
  if (s >= 1) R.legs.forEach((lg) => b.p('cyl', BRZ, [0, 0.47, 0.03], [0.4, 0.3, 0.4], null, { parent: lg, gloss: true }));
  if (s >= 2) around(3, (a, i) => {
    const x = Math.cos(a) * 1.25, z = Math.sin(a) * 1.25;
    b.p('cyl8', 0xe8e0d0, [x, y + 0.4 + (i % 2) * 0.25, z], [0.32, 0.8 + (i % 2) * 0.5, 0.32], null, { flat: true });
    b.p('box', 0xe8e0d0, [x, y + 0.85 + (i % 2) * 0.5, z], [0.42, 0.1, 0.42], [0, 0, (i - 1) * 12], { flat: true });
  }, Math.PI / 2 + 0.4);
  if (s >= 3) {
    const lc = b.g([0, 0.45, 0], null, R.head);
    around(10, (a, i) => b.p('leaf', GOLD, [Math.cos(a) * 0.4, 0, Math.sin(a) * 0.4], [0.12, 0.22, 1], [0, -a * R2D, i % 2 ? 30 : -30], { parent: lc, gloss: true }));
    if (R.torso) {
      const cp = b.g([0, 0.25, -0.35], [8, 0, 0], R.torso);
      b.a(cp, 'swing', { ax: 'x', amp: 0.08, sp: 1.4 });
      b.p('box', 0xb8202a, [0, -0.75, 0], [0.9, 1.5, 0.04], null, { parent: cp });
    }
  }
  return { yaw, muzzles: [muzzleAt(ah, [0, 0, 0])] };
};

// ================================================================ GLOOM ALCHEMIST: Potion Golem
M.alchemist = (b, s, L) => {
  const y = baseMech(b, 0x8aff5a, 1.15, L);
  const GL = 0xdff6ff, LIQ = 0x6aff5a, LIQ2 = 0xb06cff, BR = 0xc89a4a;
  const yaw = b.g([0, y, 0]);
  for (const sd of [-1, 1]) {
    const lg = b.g([sd * 0.35, 0, 0], null, yaw);
    b.a(lg, 'swing', { ax: 'x', amp: 0.1, sp: 2, ph: sd > 0 ? 0 : 3.1 });
    b.p('cyl', BR, [0, 0.3, 0], [0.22, 0.6, 0.22], null, { parent: lg, gloss: true });
    b.p('hemi', BR, [0, 0, 0.06], [0.36, 0.2, 0.46], null, { parent: lg, gloss: true });
  }
  const bd = b.g([0, 0, 0], null, yaw);
  b.a(bd, 'bob', { amp: 0.04, sp: 2 });
  const liq = b.p('sphere', LIQ, [0, 1.15, 0], [1.42, 1.15, 1.42], null, { parent: bd, glow: 1.4 });
  b.a(liq, 'pulse', { amp: 0.04, sp: 3 });
  if (s >= 2) b.p('sphere', LIQ2, [0, 1.42, 0], [1.2, 0.5, 1.2], null, { parent: bd, glow: 1.6, opacity: 0.85 });
  b.p('sphere', GL, [0, 1.25, 0], 1.7, null, { parent: bd, gloss: true, opacity: 0.3 });
  for (let i = 0; i < 6; i++) {
    const bb = b.p('sphere', 0xe8ffe0, [Math.cos(i * 2) * 0.3, 0.8 + (i % 3) * 0.3, Math.sin(i * 2) * 0.3], 0.06 + (i % 2) * 0.04, null, { parent: bd, glow: 1, opacity: 0.8 });
    b.a(bb, 'float', { amp: 0.15, sp: 1.6, ph: i });
  }
  for (const sd of [-1, 1]) eyeball(b, bd, [sd * 0.25, 1.3, 0.62], 0.12, 0x1a1a24, { irisGlow: 0 });
  for (const yy of [0.75, 1.65]) b.p('torusThin', BR, [0, yy, 0], [yy > 1 ? 1.4 : 1.5, yy > 1 ? 1.4 : 1.5, 6], [90, 0, 0], { parent: bd, gloss: true });
  b.p('cyl', GL, [0, 2.3, 0], [0.42, 0.55, 0.42], null, { parent: bd, gloss: true, opacity: 0.4 });
  b.p('cyl', LIQ, [0, 2.2, 0], [0.32, 0.3, 0.32], null, { parent: bd, glow: 1.4 });
  b.p('cyl', 0xa87a4a, [0, 2.65, 0], [0.48, 0.3, 0.48], null, { parent: bd });
  if (s >= 3) {
    b.p('torusFat', GOLD, [0, 2.85, 0], [0.42, 0.42, 1.5], [90, 0, 0], { parent: bd, gloss: true });
    around(5, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.21, 2.97, Math.sin(a) * 0.21], [0.07, 0.18, 0.07], null, { parent: bd, gloss: true }));
  } else puffs(b, bd, [0, 3.0, 0], 2, LIQ, 0.35);
  const muzzles = [];
  for (const sd of [-1, 1]) {
    b.p('sphere', BR, [sd * 0.85, 1.55, 0], 0.22, null, { parent: bd, gloss: true });
    const arm = b.g([sd * 0.85, 1.55, 0], [0, 0, sd * -25], bd);
    if (sd > 0) b.a(arm, 'fireSwing', { ax: 'x', amp: -1.2 });
    else b.a(arm, 'swing', { ax: 'x', amp: 0.15, sp: 1.5 });
    b.p('cyl', GL, [sd * 0.05, -0.4, 0], [0.18, 0.7, 0.18], null, { parent: arm, gloss: true, opacity: 0.45 });
    b.p('cyl', sd > 0 ? LIQ : LIQ2, [sd * 0.05, -0.4, 0], [0.1, 0.62, 0.1], null, { parent: arm, glow: 1.4 });
    const hd = b.g([sd * 0.08, -0.85, 0.05], null, arm);
    b.p('sphere', BR, [0, 0, 0], 0.16, null, { parent: hd, gloss: true });
    b.p('sphere', GL, [0, -0.18, 0.05], 0.24, null, { parent: hd, gloss: true, opacity: 0.5 });
    b.p('sphere', sd > 0 ? 0xff4a8a : 0x7fd8ff, [0, -0.2, 0.05], 0.17, null, { parent: hd, glow: 1.8 });
    if (sd > 0) muzzles.push(muzzleAt(hd, [0, -0.2, 0.1]));
  }
  if (s >= 1) for (const sd of [-1, 1]) b.p('cyl8', BR, [sd * 0.5, 1.9, -0.55], [0.06, 0.8, 0.06], [30, 0, sd * 20], { parent: bd, gloss: true });
  if (s >= 3) orbit(b, 4, 1.4, y + 1.6, (g, i) => {
    b.p('sphere', GL, [0, 0, 0], 0.2, null, { parent: g, opacity: 0.5, gloss: true });
    b.p('sphere', [0xff4a8a, 0x7fd8ff, LIQ, LIQ2][i], [0, -0.02, 0], 0.14, null, { parent: g, glow: 1.8 });
  }, { sp: 0.9 });
  return { yaw, muzzles };
};

// ================================================================ CHAINBINDER: Kraken Warden
M.binder = (b, s, L) => {
  const y = baseRune(b, 0x5ae0c8, 1.15, L);
  const GH = 0x5ae0c8, GH2 = 0x2a9a8a;
  for (let i = 0; i < 3; i++) {
    const w = b.g([0, y + 0.06 + i * 0.01, 0]);
    b.a(w, 'spin', { sp: 0.6 + i * 0.4 });
    b.p('torusThin', GH, [0, 0, 0], [0.9 + i * 0.6, 0.9 + i * 0.6, 6], [90, 0, 0], { parent: w, glow: 1.6, opacity: 0.6 });
    b.p('box', GH, [0.45 + i * 0.3, 0, 0], [0.3, 0.02, 0.06], null, { parent: w, glow: 2, opacity: 0.7 });
  }
  const yaw = b.g([0, y + 0.3, 0]);
  const bd = b.g([0, 0, 0], null, yaw);
  b.a(bd, 'bob', { amp: 0.1, sp: 1.1 });
  b.p('sphere', GH, [0, 2.0, -0.2], [1.15, 1.6, 1.15], [-15, 0, 0], { parent: bd, glow: 0.7, opacity: 0.72 });
  b.p('sphere', GH, [0, 1.15, 0.02], [1.25, 1.0, 1.1], null, { parent: bd, glow: 0.7, opacity: 0.78 });
  for (const sd of [-1, 1]) eyeball(b, bd, [sd * 0.36, 1.2, 0.48], 0.13, 0xfff2a0, { slit: true, irisGlow: 2.4, white: 0xdffff6, glowWhite: 0.6 });
  const muzzles = [];
  for (let i = 0; i < 8; i++) {
    const a = Math.PI / 2 + (i / 8) * Math.PI * 2;
    const t = radial(b, bd, a, 0.35, 0.78);
    const front = i === 0;
    b.a(t, 'swing', { ax: 'z', amp: front ? 0.1 : 0.2, sp: 1.3 + (i % 3) * 0.2, ph: i });
    const n = 6;
    let px = 0.1, py = 0;
    for (let k = 0; k < n; k++) {
      const up = front ? k * 0.18 : (k > 3 ? (k - 3) * 0.14 : -k * 0.12);
      px += 0.2; py = up;
      b.p('sphere', k % 2 ? GH : GH2, [px, py, 0], 0.2 - k * 0.022, null, { parent: t, glow: 0.8, opacity: 0.8 });
      if (k % 2 && s >= 1) b.p('sphere', 0xdffff6, [px, py - 0.08, 0.05], 0.035, null, { parent: t, glow: 1.2 });
    }
    if (front) {
      around(4, (q, j) => b.p('torusThin', 0x9aa6b4, [px + 0.15 + j * 0.12, py, 0], [0.12, 0.08, 3], [0, j % 2 ? 90 : 0, 0], { parent: t, gloss: true }), 0);
      muzzles.push(muzzleAt(t, [px + 0.6, py, 0]));
    }
  }
  const ch = b.g([0, 1.4, 0], [10, 0, -8], bd);
  b.a(ch, 'spin', { sp: 0.7 });
  around(20, (a, i) => b.p('torusThin', i % 2 ? 0x9aa6b4 : GH, [Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15], [0.2, 0.13, 3], [0, -a * R2D + (i % 2 ? 90 : 0), 0], { parent: ch, glow: i % 2 ? 0 : 1.8, gloss: true }));
  if (s >= 2) for (const sd of [-1, 1]) {
    const an = b.g([sd * 1.3, y + 0.8, -0.5]);
    b.a(an, 'float', { amp: 0.15, sp: 0.9, ph: sd });
    b.p('cyl8', GH2, [0, 0.3, 0], [0.08, 0.9, 0.08], null, { parent: an, glow: 0.8, opacity: 0.8 });
    b.p('arc', GH2, [0, -0.1, 0], [0.7, 0.7, 2], [0, 0, 180], { parent: an, glow: 0.8, opacity: 0.8 });
    b.p('box', GH2, [0, 0.62, 0], [0.4, 0.08, 0.08], null, { parent: an, glow: 0.8, opacity: 0.8 });
  }
  if (s >= 3) {
    const cr = b.g([0, 2.75, -0.35], null, bd);
    around(6, (a, i) => b.p('cone6', i % 2 ? 0xff7a8a : 0xffb0a0, [Math.cos(a) * 0.3, 0.15, Math.sin(a) * 0.3], [0.1, 0.4 + (i % 2) * 0.15, 0.1], [Math.sin(a) * 20, 0, -Math.cos(a) * 20], { parent: cr, gloss: true }));
  }
  return { yaw, muzzles };
};

// ---------------------------------------------------------------- registration
const SIG = { halo: 0xff6a9a, mortar: 0xff5a14, volt: 0x7fd8ff, golem: 0xd8b484, flak: 0xffb020, eye: 0xffb020, spike: 0xc89a6a, gravity: 0x7fb8ff, hex: 0xc070ff, thorn: 0x7fe85a, mill: GOLD, drum: 0xff3af2, beacon: 0x9fb8ff, commander: 0xd8344a, forge: 0xffb347, mender: 0x7fe8c0, hive: 0xffc02a, silo: 0xff7a1a, bellows: 0xff5a14, thresher: GOLD, archer: 0x9fd0ff, kunai: 0x7fd8ff, ballista: 0x2a8ad8, cryo: 0x9fe0ff, gong: 0xfff2a0, tarpit: 0x8aff5a, paladin: 0xc8962a, alchemist: 0x8aff5a, binder: 0x5ae0c8 };
const maxVis = (id) => {
  const d = TOWER_MAP[id];
  return d ? (d.vis ? d.vis[d.vis.length - 1] : d.ups.length) : 6;
};
const stage = (id, L) => Math.max(0, Math.min(3, Math.round((3 * L) / Math.max(1, maxVis(id)))));
for (const id of Object.keys(M)) {
  CATA[id] = (b, L) => M[id](b, stage(id, L), L);
  addSigil(id, SIG[id]);
}
