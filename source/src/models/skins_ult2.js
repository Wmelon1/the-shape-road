// Ultimate skins for the remaining 29 towers (1.5.7). Same rules as the first ten: the tower is restyled in a
// new material, its aiming part grows (skins.js), and these builders pile on oversized, tower-specific detail.
// Each gets (b, k, refs, H): k = bounds from skins.js (yawTop/yawMid/yawHalf in yaw space, head/back/torsoHalf
// for orb folk), H = { onTop, shroud, muz } helpers.
import { around, ring } from './kit.js';

const R2D = 180 / Math.PI;
const GOLD = 0xffcf4a;
const NC = 0x2af6ff, NM = 0xff3af2, ND = 0x181826; // neon cyan / magenta / body
const BRASS = 0xe0aa44, COPPER = 0xa8682a, STEEL = 0x44484f;
const OBS = 0x141018, MAGMA = 0xff5a14;
const JADE = 0x3fbf7f, JADE_D = 0x1f7a4c;
const VOID = 0x2a1648, VIO = 0xd070ff, ICE = 0x7fd8ff;
const PORC = 0xfaf7f0, COB = 0x2342b0;
const CRY = 0xbfe8ff, CRY2 = 0xe8f8ff;
const PINK = 0xff8fc8, MINT = 0x7fe8c0, LEMON = 0xfff08a, SKY = 0x8fd8ff;
const MARBLE = 0xfaf7f0, RUBY = 0xd8344a;

// A group at angle a on a circle whose local +x points outward (y up, z along the circle).
const radial = (b, par, a, r, y) => b.g([Math.cos(a) * r, y, Math.sin(a) * r], [0, -a * R2D, 0], par);
// Side/middle helpers in yaw space.
const mid = (k) => k.yawMid;
const wide = (k) => Math.max(0.35, Math.max(k.yawHalf.x, k.yawHalf.z));

// Feathered wing: n feathers fanning out sideways from the group's origin.
function wing(b, par, sd, n, len, cols, o = {}) {
  for (let i = 0; i < n; i++) b.p('leaf', cols[i % cols.length], [sd * (0.4 + i * 0.28), -i * 0.04, -i * 0.02], [0.3, len - i * 0.06, 1.2], [0, 0, sd * -90 + sd * i * 4], { parent: par, gloss: true, glow: i === n - 1 ? (o.tipGlow ?? 0) : 0 });
}
// Upright rocket / shell: segment colours stack up, nose cone on top.
function stripes(b, par, pos, segs, r, segH, cols, nose) {
  segs.forEach((_, i) => b.p('cyl', cols[i % cols.length], [pos[0], pos[1] + segH * (i + 0.5), pos[2]], [r * 2, segH, r * 2], null, { parent: par, gloss: true }));
  if (nose) b.p('cone', nose, [pos[0], pos[1] + segH * segs.length + r * 0.9, pos[2]], [r * 2, r * 1.8, r * 2], null, { parent: par, gloss: true });
}
// Spinning gear facing sideways (x axis).
function sideGear(b, par, pos, d, col, sp) {
  const g = b.g(pos, [0, 90, 0], par);
  b.a(g, 'spin', { ax: 'z', sp });
  b.p('gear', col, [0, 0, 0], [d, d, 0.2], null, { parent: g, gloss: true });
  b.p('cyl', STEEL, [0, 0, 0], [d * 0.22, 0.3, d * 0.22], [90, 0, 0], { parent: g });
  return g;
}
// Steam / smoke puffs rising from a point.
function puffs(b, par, pos, n, col = 0xf2f2ee, op = 0.5) {
  for (let i = 0; i < n; i++) {
    const p = b.p('sphere', col, [pos[0], pos[1] + i * 0.32, pos[2]], 0.18 + i * 0.07, null, { parent: par, opacity: op - i * 0.08, soft: true });
    b.a(p, 'float', { amp: 0.15, sp: 1.4, ph: i * 1.3 });
  }
}
// Dial gauge facing +z.
function gauge(b, par, pos, r = 0.2) {
  const g = b.g(pos, null, par);
  b.p('cyl', BRASS, [0, 0, 0], [r * 2, 0.08, r * 2], [90, 0, 0], { parent: g, gloss: true });
  b.p('cyl', 0xf4efe2, [0, 0, 0.045], [r * 1.6, 0.02, r * 1.6], [90, 0, 0], { parent: g });
  const nd = b.g([0, 0, 0.06], null, g);
  b.a(nd, 'swing', { ax: 'z', amp: 0.8, sp: 2 });
  b.p('box', RUBY, [0, r * 0.4, 0], [0.03, r * 0.8, 0.01], null, { parent: nd });
}
// Ring of things orbiting at height y.
function orbiters(b, n, r, y, make, o = {}) {
  for (let i = 0; i < n; i++) {
    const g = b.g([0, y + (i % 2) * (o.dy ?? 0.35), 0]);
    b.a(g, 'orbit', { r: r + (o.dr ? (i % 3) * o.dr : 0), sp: o.sp ?? 0.8, ph: (i / n) * Math.PI * 2, amp: o.amp ?? 0.2 });
    make(g, i);
  }
}
// Radial spikes/slabs leaning outward around a circle (on the ground unless par given).
function crownRing(b, par, n, r, y, geo, col, scl, lean, o = {}) {
  around(n, (a, i) => {
    const g = radial(b, par, a, r, y);
    b.p(geo, typeof col === 'function' ? col(i) : col, [0, scl[1] / 2, 0], scl, [0, 0, -lean], { parent: g, gloss: true, ...o });
  }, o.off ?? 0);
}

export const ULT2 = {
  // ------------------------------------------------------------ Shard Halo: Gilded Seraph
  halo(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), bz = m.z - k.yawHalf.z * 0.5 - 0.1;
    for (const sd of [-1, 1]) for (let j = 0; j < 3; j++) {
      const w = b.g([m.x + sd * 0.15, m.y + 0.45 - j * 0.38, bz], [0, sd * 15, sd * (28 - j * 30)], Y);
      b.a(w, 'flap', { ax: 'y', amp: 0.16, sp: 1.3, ph: sd > 0 ? 0 : 3.1 });
      wing(b, w, sd, 5, 0.95 - j * 0.12, [MARBLE, MARBLE, 0xfff0b0, MARBLE, GOLD], { tipGlow: 1.4 });
    }
    for (let i = 0; i < 3; i++) {
      const r = 0.95 + i * 0.3;
      const g = b.g([m.x, m.y, m.z], [90 + (i - 1) * 28, i * 50, 0], Y);
      b.a(g, 'spin', { ax: 'z', sp: (i % 2 ? -1 : 1) * (0.9 + i * 0.3) });
      around(8 + i * 2, (a) => b.p('oct', i === 1 ? 0xfff0b0 : GOLD, [Math.cos(a) * r, Math.sin(a) * r, 0], [0.14, 0.4, 0.14], [0, 0, a * R2D - 90], { parent: g, gloss: true, glow: i === 1 ? 2 : 0 }));
    }
    const cr = H.onTop(b, k, Y, 0.25, null, -0.25);
    b.a(cr, 'spin', { ax: 'z', sp: 0.5 });
    around(14, (a, i) => b.p('blade', i % 2 ? GOLD : 0xfff0b0, [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], [0.09, i % 2 ? 0.5 : 0.32, 0.05], [0, 0, a * R2D - 90], { parent: cr, glow: i % 2 ? 0 : 2.2, gloss: true }));
    around(7, (a, i) => {
      const c = b.p('sphere', 0xffffff, [Math.cos(a) * k.rad * 0.85, 0.42 + (i % 2) * 0.12, Math.sin(a) * k.rad * 0.85], 0.4 + (i % 3) * 0.08, null, { soft: true });
      b.a(c, 'bob', { amp: 0.06, sp: 1.2, ph: i });
    });
    b.p('torusThin', GOLD, [0, 0.12, 0], [k.rad * 2.4, k.rad * 2.4, 3], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ Mortar Dome: Brass Bombard
  mortar(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      H.shroud(b, mz, 1.1, 0.74, COPPER);
      for (let j = 0; j < 3; j++) b.p('torusThin', BRASS, [mz.p.x, mz.p.y, mz.p.z - 0.12 - j * 0.42], [0.82, 0.82, 4], null, { parent: mz.par, gloss: true });
      around(8, (a) => b.p('sphere', STEEL, [mz.p.x + Math.cos(a) * 0.38, mz.p.y + Math.sin(a) * 0.38, mz.p.z - 0.04], 0.055, null, { parent: mz.par }));
    }
    sideGear(b, Y, [m.x - (k.yawHalf.x + 0.08), m.y, m.z], 1.1, BRASS, 1.1);
    sideGear(b, Y, [m.x + k.yawHalf.x + 0.08, m.y, m.z], 1.1, BRASS, -1.1);
    gauge(b, Y, [m.x, m.y + 0.05, m.z + k.yawHalf.z + 0.03], 0.22);
    const st = [m.x - 0.3, k.yawTop.y - 0.25, m.z - k.yawHalf.z * 0.6];
    b.p('cyl', COPPER, [st[0], st[1] + 0.5, st[2]], [0.3, 1.0, 0.3], null, { parent: Y, gloss: true });
    b.p('cyl', STEEL, [st[0], st[1] + 1.05, st[2]], [0.4, 0.12, 0.4], null, { parent: Y });
    puffs(b, Y, [st[0], st[1] + 1.35, st[2]], 3);
    // shell racks on both flanks
    for (const sd of [-1, 1]) {
      const rk = b.g([sd * (k.rad + 0.2), 0, 0.1]);
      b.p('box', STEEL, [0, 0.32, 0], [0.55, 0.64, 1.3], null, { parent: rk, gloss: true });
      for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
        b.p('cyl', BRASS, [(r - 0.5) * 0.24, 0.86, -0.4 + c * 0.4], [0.18, 0.45, 0.18], null, { parent: rk, gloss: true });
        b.p('cone', COPPER, [(r - 0.5) * 0.24, 1.18, -0.4 + c * 0.4], [0.18, 0.2, 0.18], null, { parent: rk, gloss: true });
      }
    }
    b.p('torusThin', BRASS, [0, 0.14, 0], [k.rad * 2.35, k.rad * 2.35, 3], [90, 0, 0], { gloss: true });
    around(12, (a) => b.p('cyl8', STEEL, [Math.cos(a) * (k.rad + 0.05), 0.16, Math.sin(a) * (k.rad + 0.05)], [0.12, 0.12, 0.12]));
  },

  // ------------------------------------------------------------ Volt Jelly: Neon Medusa
  volt(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), r = wide(k);
    const rim = b.g([m.x, m.y - k.yawHalf.y * 0.15, m.z], null, Y);
    b.a(rim, 'spin', { sp: 0.6 });
    around(14, (a, i) => {
      const g = radial(b, rim, a, r * 1.02, 0);
      b.p('cone', i % 2 ? NC : NM, [0.12, 0, 0], [0.12, 0.42, 0.12], [0, 0, -115], { parent: g, glow: 2.4 });
    });
    // long neon tendrils hanging from the bell
    const top = m.y - k.yawHalf.y * 0.55;
    const segs = Math.max(3, Math.min(7, Math.floor((k.yawY + top * k.ys - 0.5) / (0.26 * k.ys))));
    around(10, (a, i) => {
      const t = b.g([m.x + Math.cos(a) * r * 0.62, top, m.z + Math.sin(a) * r * 0.62], null, Y);
      b.a(t, 'swing', { ax: i % 2 ? 'x' : 'z', amp: 0.18, sp: 1.4 + (i % 3) * 0.3, ph: i });
      for (let s = 0; s < segs; s++) b.p('sphere', s % 2 ? NC : NM, [Math.cos(a) * s * 0.05, -s * 0.26, Math.sin(a) * s * 0.05], 0.13 - s * 0.012, null, { parent: t, glow: 2.2 });
    });
    const hal = b.g([m.x, m.y + k.yawHalf.y * 0.5, m.z], null, Y);
    b.a(hal, 'spin', { sp: 1.2 });
    ring(b, NC, [0, 0, 0], r * 0.9, hal, { thin: true, th: 3, glow: 2.6 });
    ring(b, NM, [0, 0.12, 0], r * 0.6, hal, { thin: true, th: 3, glow: 2.6 });
    orbiters(b, 5, k.rad + 0.55, k.h * 0.55, (g, i) => {
      b.p('sphere', i % 2 ? NC : NM, [0, 0, 0], 0.16, null, { parent: g, glow: 3 });
      b.p('ico1', i % 2 ? NM : NC, [0, 0, 0], 0.3, null, { parent: g, glow: 1.2, opacity: 0.45 });
    }, { sp: 1.6, amp: 0.3 });
    b.p('ring', NC, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 2 });
    around(4, (a) => {
      const x = Math.cos(a) * (k.rad + 0.3), z = Math.sin(a) * (k.rad + 0.3);
      b.p('cyl8', ND, [x, 0.7, z], [0.1, 1.4, 0.1]);
      for (let i = 0; i < 3; i++) b.p('torusThin', i % 2 ? NM : NC, [x, 0.4 + i * 0.4, z], [0.3, 0.3, 3], [90, 0, 0], { glow: 2.4 });
      const sp = b.p('sphere', NC, [x, 1.45, z], 0.13, null, { glow: 3 });
      b.a(sp, 'pulse', { amp: 0.5, sp: 7, ph: a });
    }, Math.PI / 4);
  },

  // ------------------------------------------------------------ Bulwark Golem: Jade Colossus
  golem(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), th = k.torsoHalf || k.yawHalf;
    for (const sd of [-1, 1]) {
      const p = b.g([m.x + sd * (th.x + 0.3), m.y + th.y * 0.75, m.z], [0, 0, sd * -12], Y);
      b.p('dod', JADE, [0, 0, 0], [0.85, 0.62, 0.8], null, { parent: p, gloss: true, flat: true });
      b.p('torusThin', GOLD, [0, -0.12, 0], [0.86, 0.86, 4], [90, 0, 0], { parent: p, gloss: true });
      for (let i = -1; i <= 1; i++) b.p('cone', JADE_D, [i * 0.22, 0.38, 0], [0.16, 0.42, 0.16], [0, 0, i * -18], { parent: p, gloss: true });
      b.p('oct', 0x8fffc0, [sd * 0.3, 0, 0.18], 0.12, null, { parent: p, glow: 2.4 });
    }
    const cr = H.onTop(b, k, Y, -0.05);
    around(6, (a, i) => b.p('oct', i % 2 ? JADE : JADE_D, [Math.cos(a) * 0.36, 0.22 + (i % 2) * 0.1, Math.sin(a) * 0.36], [0.14, 0.5 + (i % 2) * 0.2, 0.14], null, { parent: cr, gloss: true }));
    b.p('torusThin', GOLD, [0, 0.04, 0], [0.82, 0.82, 4], [90, 0, 0], { parent: cr, gloss: true });
    b.p('oct', 0x8fffc0, [0, 0.12, 0.4], 0.14, null, { parent: cr, glow: 2.6 });
    if (k.back) {
      const bk = b.g([k.back.x, k.back.y - 0.25, k.back.z - 0.15], [-8, 0, 0], Y);
      b.p('box', JADE_D, [0, 0, 0], [th.x * 2 + 0.2, 1.0, 0.18], null, { parent: bk, gloss: true });
      b.p('box', GOLD, [0, 0, -0.1], [0.12, 0.8, 0.04], null, { parent: bk, gloss: true });
      b.p('box', GOLD, [0, 0.15, -0.1], [0.5, 0.1, 0.04], null, { parent: bk, gloss: true });
    }
    orbiters(b, 6, k.rad + 0.7, 1.0, (g, i) => {
      b.p('dod', i % 2 ? JADE : JADE_D, [0, 0, 0], 0.32 + (i % 3) * 0.08, null, { parent: g, gloss: true, flat: true });
      b.p('oct', 0x8fffc0, [0, 0, 0.18], 0.07, null, { parent: g, glow: 2.6 });
    }, { sp: 0.5, dy: 0.7 });
    around(6, (a) => {
      const x = Math.cos(a) * (k.rad + 0.35), z = Math.sin(a) * (k.rad + 0.35);
      b.p('cyl8', JADE, [x, 0.65, z], [0.3, 1.3, 0.3], null, { gloss: true });
      b.p('cyl8', GOLD, [x, 1.34, z], [0.38, 0.1, 0.38], null, { gloss: true });
      b.p('oct', 0x8fffc0, [x, 1.5, z], 0.1, null, { glow: 2.6 });
    }, Math.PI / 6);
    b.p('ring', 0x8fffc0, [0, 0.07, 0], [k.rad * 2.7, 1, k.rad * 2.7], null, { glow: 1.6 });
    b.p('torusThin', GOLD, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 3], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ Skyguard Flak: Obsidian Skyguard
  flak(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      H.shroud(b, mz, 1.3, 0.38, OBS);
      for (let j = 0; j < 3; j++) b.p('torusThin', MAGMA, [mz.p.x, mz.p.y, mz.p.z - 0.15 - j * 0.38], [0.44, 0.44, 4], null, { parent: mz.par, glow: 2.4 });
      around(4, (a) => b.p('cone', OBS, [mz.p.x + Math.cos(a) * 0.24, mz.p.y + Math.sin(a) * 0.24, mz.p.z + 0.02], [0.08, 0.26, 0.08], [90, 0, 0], { parent: mz.par, gloss: true }), Math.PI / 4);
    }
    const skirt = b.g([m.x, m.y - k.yawHalf.y * 0.35, m.z], null, Y);
    around(10, (a, i) => {
      const g = radial(b, skirt, a, wide(k) * 1.02, 0);
      b.p('box', OBS, [0.05, 0, 0], [0.1, 0.55, 0.34], [0, 0, -25], { parent: g, gloss: true });
      if (i % 2) b.p('box', MAGMA, [0.11, 0, 0], [0.02, 0.4, 0.06], [0, 0, -25], { parent: g, glow: 2.4 });
    });
    const fin = H.onTop(b, k, Y, -0.05, null, -0.25);
    b.p('box', OBS, [0, 0.5, 0], [0.12, 1.0, 0.8], [-12, 0, 0], { parent: fin, gloss: true });
    b.p('box', MAGMA, [0, 0.55, -0.42], [0.04, 0.9, 0.04], [-12, 0, 0], { parent: fin, glow: 2.4 });
    const dish = b.g([0, 1.1, 0.1], null, fin);
    b.a(dish, 'spin', { sp: 2 });
    b.p('hemi', OBS, [0, 0, 0.12], [0.75, 0.24, 0.75], [-70, 0, 0], { parent: dish, gloss: true });
    b.p('sphere', MAGMA, [0, 0.1, 0.4], 0.09, null, { parent: dish, glow: 3 });
    b.p('ring', MAGMA, [0, 0.06, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 2.2 });
    crownRing(b, null, 10, k.rad + 0.3, 0, 'oct', OBS, [0.28, 0.95, 0.28], 14);
  },

  // ------------------------------------------------------------ Watcher Eye: Void Watcher
  eye(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), r = wide(k);
    const iris = b.g([m.x, m.y, m.z - k.yawHalf.z - 0.18], null, Y);
    b.a(iris, 'spin', { ax: 'z', sp: 0.6 });
    b.p('torusThin', VIO, [0, 0, 0], [r * 1.7, r * 1.7, 3], null, { parent: iris, glow: 2.4 });
    b.p('torusThin', ICE, [0, 0, 0], [r * 2.1, r * 2.1, 2], null, { parent: iris, glow: 2 });
    around(16, (a, i) => b.p('blade', i % 2 ? VIO : ICE, [Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, 0], [0.07, i % 2 ? 0.42 : 0.26, 0.04], [0, 0, a * R2D - 90], { parent: iris, glow: 2.4 }));
    const low = m.y - k.yawHalf.y * 0.7;
    around(8, (a, i) => {
      const t = radial(b, Y, a, r * 0.55, low);
      t.position.x += m.x; t.position.z += m.z;
      b.a(t, 'swing', { ax: 'z', amp: 0.22, sp: 1.3, ph: i });
      for (let s = 0; s < 4; s++) b.p('cone', s === 3 ? VIO : VOID, [0.12 + s * 0.14, -0.2 - s * 0.24, 0], [0.18 - s * 0.03, 0.34, 0.18 - s * 0.03], [0, 0, 180 + 20 + s * 8], { parent: t, gloss: s < 3, glow: s === 3 ? 2.6 : 0 });
    });
    orbiters(b, 6, k.rad + 0.6, k.h * 0.55, (g, i) => {
      const e = b.g([0, 0, 0], [0, 90, 0], g);
      b.a(e, 'blink', { r: 3 + i * 0.7 });
      b.p('sphere', 0xf4f0ff, [0, 0, 0], 0.26, null, { parent: e, gloss: true });
      b.p('sphere', VIO, [0, 0, 0.1], [0.16, 0.16, 0.1], null, { parent: e, glow: 1.8 });
      b.p('sphere', 0x050508, [0, 0, 0.14], [0.08, 0.08, 0.05], null, { parent: e });
    }, { sp: 0.6, dy: 0.5 });
    orbiters(b, 6, k.rad + 0.25, k.h * 0.4, (g) => b.p('star4', 0xffffff, [0, 0, 0], 0.12, null, { parent: g, glow: 3 }), { sp: -1.3, dy: 0.6, dr: 0.2 });
    b.p('ring', VIO, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.8 });
    around(6, (a) => b.p('tri', ICE, [Math.cos(a) * k.rad * 1.15, 0.09, Math.sin(a) * k.rad * 1.15], [0.36, 0.36, 0.36], [-90, 0, -a * R2D], { glow: 2.2 }));
  },

  // ------------------------------------------------------------ Spike Weaver: Crystal Weaver
  spike(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    const web = b.g([m.x, m.y + 0.6, m.z - k.yawHalf.z - 0.35], null, Y);
    b.a(web, 'swing', { ax: 'z', amp: 0.05, sp: 0.8 });
    const R = 1.35;
    around(10, (a) => b.p('box', CRY2, [Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0], [R, 0.035, 0.035], [0, 0, a * R2D], { parent: web, glow: 1.5 }));
    for (let i = 1; i <= 3; i++) b.p('torusThin', CRY, [0, 0, 0], [R * 0.62 * i, R * 0.62 * i, 2], null, { parent: web, glow: 1.3 });
    for (let i = 0; i < 3; i++) {
      const sac = b.g([-0.7 + i * 0.7, -0.55 - (i % 2) * 0.2, 0.05], null, web);
      b.a(sac, 'swing', { ax: 'x', amp: 0.2, sp: 1.2, ph: i });
      b.p('box', CRY2, [0, 0.15, 0], [0.02, 0.3, 0.02], null, { parent: sac, glow: 1.5 });
      b.p('ico1', CRY, [0, -0.08, 0], 0.26, null, { parent: sac, gloss: true, opacity: 0.7 });
      b.p('sphere', 0x9fe0ff, [0, -0.08, 0], 0.11, null, { parent: sac, glow: 2.6 });
    }
    const bk = H.onTop(b, k, Y, -0.08);
    around(5, (a, i) => b.p('oct', i % 2 ? CRY : CRY2, [Math.cos(a) * 0.22, 0.3, Math.sin(a) * 0.22], [0.16, 0.7 + (i % 2) * 0.3, 0.16], [Math.sin(a) * 20, 0, -Math.cos(a) * 20], { parent: bk, gloss: true, glow: 0.8 }), 0.3);
    b.p('oct', 0xe8f8ff, [0, 0.55, 0], [0.22, 1.0, 0.22], null, { parent: bk, glow: 2 });
    crownRing(b, null, 12, k.rad + 0.25, 0, 'oct', (i) => (i % 2 ? CRY : CRY2), [0.22, 0.85, 0.22], 16, { glow: 0.6 });
    b.p('ring', CRY2, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.6 });
    orbiters(b, 4, k.rad + 0.5, 1.2, (g) => b.p('oct', CRY2, [0, 0, 0], [0.1, 0.3, 0.1], null, { parent: g, glow: 2.4 }), { sp: 1.1 });
  },

  // ------------------------------------------------------------ Gravity Monk: Singularity Monk
  gravity(b, k, refs, H) {
    const Y = refs.yaw, vo = refs.muzzles[0];
    if (vo) {
      b.p('sphere', 0x020204, [0, 0, 0], 0.62, null, { parent: vo });
      const disk = b.g([0, 0, 0], [72, 20, 0], vo);
      b.a(disk, 'spin', { ax: 'z', sp: 2.6 });
      b.p('torus', 0xff9a4a, [0, 0, 0], [1.25, 1.25, 2.2], null, { parent: disk, glow: 2.6 });
      b.p('torusThin', VIO, [0, 0, 0], [1.75, 1.75, 2], null, { parent: disk, glow: 2.2 });
      b.p('torusThin', 0xffffff, [0, 0, 0], [1.15, 1.15, 3], [0, 90, 0], { parent: vo, glow: 1.4, opacity: 0.6 });
    }
    const hal = H.onTop(b, k, Y, 0.1, null, -0.3);
    b.a(hal, 'spin', { ax: 'z', sp: -0.4 });
    b.p('torusThin', VIO, [0, 0, 0], [1.25, 1.25, 3], null, { parent: hal, glow: 2.2 });
    around(8, (a) => b.p('star4', ICE, [Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0], 0.13, null, { parent: hal, glow: 2.6 }));
    orbiters(b, 5, k.rad + 0.5, 0.9, (g, i) => {
      b.p('cyl8', 0x1a1024, [0, 0, 0], [0.5, 0.12, 0.38], null, { parent: g, gloss: true, flat: true });
      b.p('box', VIO, [0, 0.07, 0], [0.24, 0.01, 0.05], [0, i * 30, 0], { parent: g, glow: 2.4 });
    }, { sp: 0.45, dy: 0.5 });
    around(10, (a, i) => {
      const g = radial(b, null, a, 0.75, 0.42);
      b.p('leaf', i % 2 ? VOID : 0x3a1a6a, [0.35, 0.08, 0], [0.42, 0.8, 1], [-90, 0, -70], { parent: g, gloss: true });
    });
    orbiters(b, 8, 0.9, k.h * 0.5, (g) => b.p('star4', 0xffffff, [0, 0, 0], 0.09, null, { parent: g, glow: 3 }), { sp: 2.2, dy: 0.5, dr: 0.25, amp: 0.4 });
    b.p('ring', VIO, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.8 });
  },

  // ------------------------------------------------------------ Hex Breaker: Neon Hexer
  hex(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    const hx = b.g([m.x, m.y + 0.2, m.z - k.yawHalf.z - 0.2], null, Y);
    b.a(hx, 'spin', { ax: 'z', sp: 0.35 });
    for (const [R, col] of [[1.35, NC], [0.95, NM]]) {
      const ra = R * Math.cos(Math.PI / 6);
      around(6, (a) => {
        const t = a + Math.PI / 6;
        b.p('box', col, [Math.cos(t) * ra, Math.sin(t) * ra, 0], [R, 0.08, 0.05], [0, 0, t * R2D + 90], { parent: hx, glow: 2.4 });
      });
    }
    around(6, (a, i) => b.p('box', i % 2 ? NM : NC, [Math.cos(a) * 1.15, Math.sin(a) * 1.15, 0.02], [0.14, 0.14, 0.03], [0, 0, 45], { parent: hx, glow: 2.6 }));
    orbiters(b, 8, k.rad + 0.35, k.h * 0.45, (g, i) => {
      const r = b.p('box', i % 2 ? NC : NM, [0, 0, 0], [0.16, 0.06, 0.16], [0, 0, 45], { parent: g, glow: 2.6 });
      b.a(r, 'pulse', { amp: 0.4, sp: 6, ph: i });
    }, { sp: 1.4, dy: 0.5 });
    orbiters(b, 6, k.rad + 0.75, k.h * 0.6, (g, i) => {
      const s = b.p('tri', i % 2 ? 0x9fe8ff : 0xffb0f0, [0, 0, 0], [0.42, 0.42, 0.42], [i * 25, i * 40, 0], { parent: g, glow: 1.2, opacity: 0.7 });
      b.a(s, 'spin', { sp: 1.5 });
    }, { sp: -0.5, dy: 0.6 });
    const cr = H.onTop(b, k, Y, 0);
    around(5, (a, i) => b.p('cone', i % 2 ? NM : NC, [Math.cos(a) * 0.25, 0.25, Math.sin(a) * 0.25], [0.09, 0.45, 0.09], [Math.sin(a) * 15, 0, -Math.cos(a) * 15], { parent: cr, glow: 2.4 }));
    for (const [R, col] of [[k.rad * 1.35, NC], [k.rad * 1.05, NM]]) {
      const ra = R * Math.cos(Math.PI / 6);
      around(6, (a) => {
        const t = a + Math.PI / 6;
        b.p('box', col, [Math.cos(t) * ra, 0.08, Math.sin(t) * ra], [R, 0.03, 0.08], [0, -t * R2D + 90, 0], { glow: 2.2 });
      });
    }
  },

  // ------------------------------------------------------------ Thorn Warden: Jade Bramblelord
  thorn(b, k, refs, H) {
    const Y = refs.yaw;
    const cr = H.onTop(b, k, Y, -0.1);
    for (const sd of [-1, 1]) {
      const an = b.g([sd * 0.25, 0, 0], [0, 0, sd * -28], cr);
      b.a(an, 'swing', { ax: 'z', amp: 0.04, sp: 0.9, ph: sd });
      b.p('cyl8', JADE, [0, 0.65, 0], [0.13, 1.3, 0.13], null, { parent: an, gloss: true });
      for (const [h, l] of [[0.45, 0.5], [0.8, 0.45], [1.1, 0.35]]) {
        b.p('cyl8', JADE_D, [sd * 0.16, h + 0.1, 0], [0.08, l, 0.08], [0, 0, sd * -48], { parent: an, gloss: true });
        b.p('cone', GOLD, [sd * (0.17 + l * 0.37), h + 0.1 + l * 0.33, 0], [0.1, 0.18, 0.1], [0, 0, sd * -48], { parent: an, gloss: true });
      }
      b.p('cone', GOLD, [0, 1.38, 0], [0.12, 0.22, 0.12], null, { parent: an, gloss: true });
    }
    for (let i = 0; i < 22; i++) {
      const a = i * 0.75, y = 0.25 + (i / 22) * k.h * 0.8, r = k.rad * (0.9 - i / 70);
      b.p('capsule', i % 2 ? JADE : JADE_D, [Math.cos(a) * r, y, Math.sin(a) * r], [0.16, 0.42, 0.16], [Math.sin(a) * 60, 0, -Math.cos(a) * 60], { gloss: true });
      if (i % 2) b.p('cone', GOLD, [Math.cos(a) * (r + 0.12), y + 0.05, Math.sin(a) * (r + 0.12)], [0.07, 0.2, 0.07], [Math.sin(a) * 80, 0, -Math.cos(a) * 80], { gloss: true });
    }
    around(5, (a, i) => {
      const x = Math.cos(a) * (k.rad + 0.35), z = Math.sin(a) * (k.rad + 0.35);
      b.p('cyl8', JADE_D, [x, 0.3, z], [0.07, 0.6, 0.07]);
      const f = b.g([x, 0.62, z]);
      b.a(f, 'spin', { sp: 0.6 + i * 0.1 });
      around(6, (q) => b.p('leaf', i % 2 ? JADE : 0xcfeedd, [Math.cos(q) * 0.16, 0, Math.sin(q) * 0.16], [0.18, 0.3, 1], [-80, -q * R2D + 90, 0], { parent: f, gloss: true }));
      b.p('sphere', GOLD, [0, 0.04, 0], 0.09, null, { parent: f, glow: 1.6 });
    }, 0.5);
    crownRing(b, null, 9, k.rad + 0.15, 0, 'cone', JADE_D, [0.2, 0.7, 0.2], 22);
    b.p('torusThin', JADE, [0, 0.1, 0], [k.rad * 2.3, k.rad * 2.3, 5], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ Harvester Mill: Gilded Estate
  mill(b, k, refs, H) {
    const hub = refs.muzzles[0];
    if (hub) {
      around(4, (a) => {
        const arm = b.g([0, 0, 0.06], [0, 0, a * R2D + 45], hub);
        b.p('box', GOLD, [0, 1.15, 0], [0.1, 2.3, 0.06], null, { parent: arm, gloss: true });
        b.p('box', MARBLE, [0.3, 1.35, 0], [0.5, 1.6, 0.03], null, { parent: arm, gloss: true });
        b.p('box', GOLD, [0.3, 2.17, 0.01], [0.52, 0.06, 0.04], null, { parent: arm, gloss: true });
      });
      b.p('star', GOLD, [0, 0, 0.2], 0.55, null, { parent: hub, gloss: true });
      b.p('sphere', RUBY, [0, 0, 0.28], 0.16, null, { parent: hub, gloss: true });
    }
    const v = b.g([0, k.h + 0.05, 0]);
    b.p('cyl8', GOLD, [0, 0.4, 0], [0.06, 0.8, 0.06], null, { parent: v, gloss: true });
    const ar = b.g([0, 0.62, 0], null, v);
    b.a(ar, 'swing', { ax: 'y', amp: 0.6, sp: 0.5 });
    b.p('box', GOLD, [0, 0, 0], [0.04, 0.04, 0.7], null, { parent: ar, gloss: true });
    b.p('cone', GOLD, [0, 0, 0.38], [0.14, 0.18, 0.14], [90, 0, 0], { parent: ar, gloss: true });
    b.p('box', GOLD, [0, 0.06, -0.3], [0.02, 0.18, 0.18], null, { parent: ar, gloss: true });
    b.p('sphere', RUBY, [0, 0.82, 0], 0.08, null, { parent: v, gloss: true });
    around(5, (a, i) => {
      const x = Math.cos(a) * (k.rad + 0.25), z = Math.sin(a) * (k.rad + 0.25);
      for (let c = 0; c < 4 + (i % 3); c++) b.p('cyl', GOLD, [x + (c % 2) * 0.06, 0.06 + c * 0.07, z], [0.3, 0.06, 0.3], [0, 0, (c % 3) * 4], { gloss: true });
    }, 0.7);
    for (const sd of [-1, 1]) {
      const ch = b.g([sd * (k.rad + 0.3), 0, -0.5], [0, sd * 20, 0]);
      b.p('box', 0x6a3a1a, [0, 0.22, 0], [0.6, 0.4, 0.42], null, { parent: ch, gloss: true });
      b.p('box', GOLD, [0, 0.46, -0.05], [0.64, 0.08, 0.46], [-25, 0, 0], { parent: ch, gloss: true });
      b.p('sphere', GOLD, [0, 0.45, 0.05], [0.5, 0.12, 0.3], null, { parent: ch, gloss: true, glow: 0.6 });
    }
    orbiters(b, 8, k.rad + 0.55, 1.4, (g) => {
      const c = b.p('cyl', GOLD, [0, 0, 0], [0.28, 0.05, 0.28], [90, 0, 0], { parent: g, gloss: true, glow: 0.5 });
      b.a(c, 'spin', { ax: 'y', sp: 3 });
    }, { sp: 0.7, dy: 0.5 });
    around(14, (a) => {
      const x = Math.cos(a) * (k.rad + 0.6), z = Math.sin(a) * (k.rad + 0.6);
      b.p('box', MARBLE, [x, 0.3, z], [0.14, 0.6, 0.14], null, { gloss: true });
      b.p('sphere', GOLD, [x, 0.66, z], 0.1, null, { gloss: true });
    });
    b.p('torusThin', GOLD, [0, 0.5, 0], [(k.rad + 0.6) * 2, (k.rad + 0.6) * 2, 3], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ War Drummer: Porcelain Taiko
  drum(b, k, refs, H) {
    const tk = b.g([0, 0, -(k.rad * 0.8 + 0.25)]);
    for (const sd of [-1, 1]) b.p('box', 0x3a2a1a, [sd * 0.6, 0.75, 0], [0.14, 1.5, 0.14], [0, 0, sd * 10], { parent: tk });
    b.p('box', 0x3a2a1a, [0, 1.2, 0], [1.4, 0.1, 0.14], null, { parent: tk });
    const dr = b.g([0, 1.75, 0], null, tk);
    b.a(dr, 'firePulse', { amp: 0.05 });
    b.p('cyl', PORC, [0, 0, 0], [1.5, 0.95, 1.5], [90, 0, 0], { parent: dr, gloss: true });
    for (const z of [-0.36, 0, 0.36]) b.p('torusThin', COB, [0, 0, z], [1.52, 1.52, 4], null, { parent: dr, gloss: true });
    around(12, (a) => b.p('sphere', GOLD, [Math.cos(a) * 0.74, Math.sin(a) * 0.74, 0.45], 0.05, null, { parent: dr, gloss: true }));
    b.p('cyl', 0xf4eee0, [0, 0, 0.48], [1.36, 0.02, 1.36], [90, 0, 0], { parent: dr });
    const tm = b.g([0, 0, 0.5], null, dr);
    b.a(tm, 'spin', { ax: 'z', sp: 0.8 });
    around(3, (a) => {
      b.p('sphere', COB, [Math.cos(a) * 0.28, Math.sin(a) * 0.28, 0], [0.22, 0.22, 0.04], null, { parent: tm });
      b.p('leaf', COB, [Math.cos(a + 0.6) * 0.32, Math.sin(a + 0.6) * 0.32, 0], [0.16, 0.34, 0.5], [0, 0, a * R2D + 120], { parent: tm });
    });
    const cr = H.onTop(b, k, refs.yaw, 0.02, [-10, 0, 0], -0.1);
    around(9, (a, i) => b.p('box', i % 2 ? PORC : COB, [Math.cos(a / 2) * 0.42, Math.sin(a / 2) * 0.42, 0], [0.09, 0.72, 0.02], [0, 0, (a / 2) * R2D - 90], { parent: cr, gloss: true }), 0);
    b.p('torusThin', GOLD, [0, 0, 0.01], [1.55, 1.55, 3], null, { parent: cr, gloss: true });
    orbiters(b, 6, k.rad + 0.5, 1.6, (g, i) => {
      b.p('sphere', i % 2 ? COB : GOLD, [0, 0, 0], [0.2, 0.16, 0.16], [0, 0, -20], { parent: g, gloss: true });
      b.p('box', i % 2 ? COB : GOLD, [0.09, 0.25, 0], [0.04, 0.5, 0.04], null, { parent: g, gloss: true });
      b.p('box', i % 2 ? COB : GOLD, [0.17, 0.44, 0], [0.18, 0.06, 0.04], [0, 0, -25], { parent: g, gloss: true });
    }, { sp: 0.9, dy: 0.5 });
    around(12, (a, i) => {
      const g = radial(b, null, a, k.rad + 0.15, 0.08);
      b.p('leaf', i % 2 ? PORC : COB, [0.2, 0.05, 0], [0.4, 0.7, 1], [-90, 0, -60], { parent: g, gloss: true });
    });
    b.p('torusThin', GOLD, [0, 0.1, 0], [k.rad * 2.3, k.rad * 2.3, 3], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ Beacon Spire: Crystal Lighthouse
  beacon(b, k, refs, H) {
    const top = k.h;
    const cr = b.g([0, top + 0.05, 0]);
    const c = b.p('oct', CRY2, [0, 0.65, 0], [0.55, 1.3, 0.55], null, { parent: cr, glow: 2.2 });
    b.a(c, 'pulse', { amp: 0.1, sp: 3 });
    const rg = b.g([0, 0.6, 0], null, cr);
    b.a(rg, 'spin', { sp: 1.2 });
    around(8, (a, i) => b.p('oct', i % 2 ? CRY : CRY2, [Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [0.12, 0.42, 0.12], [Math.sin(a) * 25, 0, -Math.cos(a) * 25], { parent: rg, gloss: true, glow: 1 }));
    const lens = b.g([0, top - 0.75, 0]);
    b.a(lens, 'spin', { sp: -0.7 });
    ring(b, CRY, [0, 0, 0], 0.95, lens, { thin: true, th: 4, glow: 1.6 });
    around(6, (a) => {
      b.p('box', CRY2, [Math.cos(a) * 0.95, -0.2, Math.sin(a) * 0.95], [0.02, 0.4, 0.02], null, { parent: lens, glow: 1.4 });
      b.p('oct', CRY, [Math.cos(a) * 0.95, -0.45, Math.sin(a) * 0.95], [0.12, 0.26, 0.12], null, { parent: lens, glow: 1.8 });
    });
    around(4, (a) => {
      const g = radial(b, null, a, 1.05, 0);
      b.p('oct', CRY, [-0.12, top * 0.36, 0], [0.32, top * 0.72, 0.32], [0, 0, 8], { parent: g, gloss: true, glow: 0.5 });
    }, Math.PI / 4);
    around(7, (a, i) => {
      const x = Math.cos(a) * (k.rad + 0.25), z = Math.sin(a) * (k.rad + 0.25);
      for (let j = 0; j < 3; j++) b.p('oct', j % 2 ? CRY2 : CRY, [x + (j - 1) * 0.12, 0.25 + j * 0.05, z], [0.16, 0.5 + j * 0.15, 0.16], [0, 0, (j - 1) * 18], { gloss: true, glow: 0.5 });
    }, 0.3);
    orbiters(b, 6, k.rad + 0.45, top * 0.5, (g) => b.p('star4', 0xffffff, [0, 0, 0], 0.12, null, { parent: g, glow: 3 }), { sp: 0.8, dy: 0.8 });
    b.p('ring', CRY2, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.5 });
  },

  // ------------------------------------------------------------ Commander: Golden Warlord
  commander(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), th = k.torsoHalf || k.yawHalf;
    const cr = H.onTop(b, k, Y, -0.08);
    b.p('box', GOLD, [0, 0.25, -0.05], [0.1, 0.5, 0.85], null, { parent: cr, gloss: true });
    for (let i = 0; i < 6; i++) b.p('sphere', RUBY, [0, 0.4 + Math.sin(i * 0.5) * 0.12, -0.15 - i * 0.14], 0.17 - i * 0.012, null, { parent: cr, gloss: true });
    for (const sd of [-1, 1]) {
      const p = b.g([m.x + sd * (th.x + 0.22), m.y + th.y * 0.75, m.z], [0, 0, sd * -15], Y);
      b.p('hemi', GOLD, [0, 0, 0], [0.62, 0.42, 0.62], null, { parent: p, gloss: true });
      b.p('torusThin', RUBY, [0, 0.02, 0], [0.64, 0.64, 4], [90, 0, 0], { parent: p, gloss: true });
      b.p('cone', GOLD, [0, 0.32, 0], [0.12, 0.3, 0.12], null, { parent: p, gloss: true });
    }
    if (k.back) for (const sd of [-1, 1]) {
      const pole = b.g([k.back.x + sd * 0.3, 0, k.back.z - 0.2], null, Y);
      b.p('cyl8', GOLD, [0, k.back.y + 0.2, 0], [0.07, k.back.y * 2 + 0.4, 0.07], null, { parent: pole, gloss: true });
      b.p('star', GOLD, [0, k.back.y * 2 + 0.5, 0], 0.18, null, { parent: pole, gloss: true });
      const fl = b.g([0, k.back.y * 2 + 0.2, 0], null, pole);
      b.a(fl, 'swing', { ax: 'y', amp: 0.25, sp: 1.4, ph: sd });
      b.p('box', RUBY, [sd * 0.38, -0.5, 0], [0.7, 1.1, 0.04], null, { parent: fl });
      b.p('box', GOLD, [sd * 0.38, -1.08, 0], [0.72, 0.08, 0.05], null, { parent: fl, gloss: true });
      b.p('star4', GOLD, [sd * 0.38, -0.45, 0.04], 0.22, null, { parent: fl, glow: 1.4 });
    }
    orbiters(b, 5, k.rad + 0.5, 1.4, (g, i) => {
      b.p('star', i % 2 ? GOLD : 0xfff0b0, [0, 0, 0], 0.22, null, { parent: g, gloss: true, glow: i % 2 ? 0 : 1.6 });
      b.p('box', RUBY, [0, 0.22, 0], [0.12, 0.2, 0.03], null, { parent: g });
    }, { sp: 0.7 });
    around(4, (a) => {
      const x = Math.cos(a) * (k.rad + 0.25), z = Math.sin(a) * (k.rad + 0.25);
      b.p('cyl8', GOLD, [x, 0.4, z], [0.12, 0.8, 0.12], null, { gloss: true });
      b.p('cyl', GOLD, [x, 0.86, z], [0.38, 0.16, 0.38], null, { gloss: true });
      const f = b.p('cone', 0xff9a2a, [x, 1.12, z], [0.24, 0.42, 0.24], null, { glow: 2.6 });
      b.a(f, 'pulse', { amp: 0.25, sp: 8, ph: a });
    }, Math.PI / 4);
    b.p('cyl', MARBLE, [0, 0.06, 0], [k.rad * 2.5, 0.12, k.rad * 2.5], null, { gloss: true });
    b.p('torusThin', GOLD, [0, 0.13, 0], [k.rad * 2.5, k.rad * 2.5, 3], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ Forge Smith: Clockwork Foundry
  forge(b, k, refs, H) {
    const fz = -(k.rad * 0.8 + 0.35);
    const f = b.g([0, 0, fz]);
    b.p('box', COPPER, [0, 0.85, 0], [1.5, 1.5, 0.95], null, { parent: f, gloss: true });
    b.p('box', BRASS, [0, 1.62, 0], [1.6, 0.1, 1.05], null, { parent: f, gloss: true });
    const mouth = b.p('box', 0xff7a1a, [0, 0.62, 0.48], [0.7, 0.5, 0.04], null, { parent: f, glow: 2.6 });
    b.a(mouth, 'pulse', { amp: 0.12, sp: 4 });
    b.p('torusThin', BRASS, [0, 0.62, 0.5], [0.95, 0.75, 4], null, { parent: f, gloss: true });
    b.p('cyl', STEEL, [0.4, 2.2, -0.1], [0.36, 1.2, 0.36], null, { parent: f, gloss: true });
    b.p('cyl', BRASS, [0.4, 2.82, -0.1], [0.46, 0.1, 0.46], null, { parent: f, gloss: true });
    puffs(b, f, [0.4, 3.05, -0.1], 3, 0x5a5050, 0.55);
    sideGear(b, f, [-0.78, 1.0, 0], 1.0, BRASS, 1.3);
    sideGear(b, f, [0.78, 1.2, 0.1], 0.7, COPPER, -1.9);
    gauge(b, f, [-0.45, 1.3, 0.49], 0.18);
    for (const sd of [-1, 1]) b.p('cyl8', COPPER, [sd * 0.62, 1.95, 0.3], [0.1, 0.7, 0.1], [sd * 20, 0, 0], { parent: f, gloss: true });
    orbiters(b, 6, k.rad + 0.3, 0.22, (g, i) => b.p('box', i % 2 ? 0xffb347 : 0xff7a1a, [0, 0, 0], [0.32, 0.12, 0.16], null, { parent: g, glow: 2.2 }), { sp: 0.6, dy: 0, amp: 0.02 });
    b.p('torusThin', STEEL, [0, 0.12, 0], [(k.rad + 0.3) * 2, (k.rad + 0.3) * 2, 4], [90, 0, 0]);
    const cg = H.onTop(b, k, refs.yaw, 0.12);
    const gg = b.g([0, 0, 0], [90, 0, 0], cg);
    b.a(gg, 'spin', { ax: 'z', sp: 1.2 });
    b.p('gear', BRASS, [0, 0, 0], [0.55, 0.55, 0.1], null, { parent: gg, gloss: true });
  },

  // ------------------------------------------------------------ Mender Lantern: Porcelain Shrine
  mender(b, k, refs, H) {
    const top = k.h + 0.1;
    around(4, (a) => {
      const x = Math.cos(a) * 0.95, z = Math.sin(a) * 0.95;
      b.p('cyl8', PORC, [x, top / 2, z], [0.14, top, 0.14], null, { gloss: true });
      for (let i = 1; i <= 3; i++) b.p('torusThin', COB, [x, (top * i) / 4, z], [0.18, 0.18, 4], [90, 0, 0], { gloss: true });
    }, Math.PI / 4);
    b.p('frustum4', COB, [0, top + 0.15, 0], [2.3, 0.3, 2.3], [0, 45, 0], { gloss: true });
    b.p('frustum4', PORC, [0, top + 0.42, 0], [1.5, 0.26, 1.5], [0, 45, 0], { gloss: true });
    b.p('frustum4', COB, [0, top + 0.64, 0], [0.9, 0.2, 0.9], [0, 45, 0], { gloss: true });
    b.p('cyl8', GOLD, [0, top + 0.95, 0], [0.06, 0.45, 0.06], null, { gloss: true });
    b.p('sphere', GOLD, [0, top + 1.2, 0], 0.12, null, { gloss: true, glow: 0.6 });
    around(4, (a, i) => {
      const lg = b.g([Math.cos(a) * 1.05, top + 0.02, Math.sin(a) * 1.05]);
      b.a(lg, 'swing', { ax: 'x', amp: 0.12, sp: 1.3, ph: i });
      b.p('box', 0x3a2a1a, [0, -0.12, 0], [0.02, 0.24, 0.02], null, { parent: lg });
      b.p('sphere', PORC, [0, -0.38, 0], [0.3, 0.36, 0.3], null, { parent: lg, gloss: true });
      b.p('torusThin', COB, [0, -0.38, 0], [0.31, 0.31, 4], [90, 0, 0], { parent: lg });
      b.p('sphere', 0xffe08a, [0, -0.38, 0], 0.09, null, { parent: lg, glow: 2.6 });
    });
    b.p('ring', COB, [0, 0.06, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 0.9 });
    around(5, (a, i) => {
      const lp = b.g([Math.cos(a) * (k.rad + 0.25), 0.1, Math.sin(a) * (k.rad + 0.25)]);
      b.a(lp, 'bob', { amp: 0.03, sp: 1.2, ph: i });
      b.p('cyl', 0x4fa86a, [0, 0, 0], [0.42, 0.03, 0.42], null, { parent: lp });
      around(6, (q) => b.p('leaf', PORC, [Math.cos(q) * 0.1, 0.06, Math.sin(q) * 0.1], [0.12, 0.22, 1], [-55, -q * R2D + 90, 0], { parent: lp, gloss: true }));
    }, 0.4);
    orbiters(b, 3, k.rad + 0.45, 0.35, (g, i) => {
      b.p('capsule', i % 2 ? 0xff8a3a : PORC, [0, 0, 0], [0.16, 0.42, 0.16], [90, 0, 0], { parent: g, gloss: true });
      b.p('leaf', COB, [0, 0, -0.28], [0.18, 0.22, 1], [90, 0, 0], { parent: g, gloss: true });
    }, { sp: 0.7, dy: 0.05, amp: 0.08 });
  },

  // ------------------------------------------------------------ Gatling Hive: Neon Swarm
  hive(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      H.shroud(b, mz, 0.9, 0.3, ND);
      for (let j = 0; j < 2; j++) b.p('torusThin', j ? NM : NC, [mz.p.x, mz.p.y, mz.p.z - 0.1 - j * 0.45], [0.34, 0.34, 4], null, { parent: mz.par, glow: 2.4 });
    }
    const arm = b.g([m.x, m.y, m.z - 0.1], null, Y);
    around(8, (a, i) => {
      const g = radial(b, arm, a, wide(k) * 1.0, (i % 2) * 0.25 - 0.1);
      b.p('hex', ND, [0.04, 0, 0], [0.42, 0.06, 0.42], [0, 0, 90], { parent: g, gloss: true });
      b.p('hex', i % 2 ? NC : NM, [0.08, 0, 0], [0.3, 0.02, 0.3], [0, 0, 90], { parent: g, glow: 2.2 });
    }, Math.PI / 8);
    const dr = b.g([m.x + k.yawHalf.x + 0.2, m.y - 0.1, m.z - 0.2], null, Y);
    b.p('cyl', ND, [0, 0, 0], [0.7, 0.4, 0.7], [0, 0, 90], { parent: dr, gloss: true });
    b.p('torusThin', NC, [0, 0, 0], [0.72, 0.72, 4], [0, 90, 0], { parent: dr, glow: 2.4 });
    orbiters(b, 4, k.rad + 0.6, k.h * 0.6, (g, i) => {
      b.p('capsule', ND, [0, 0, 0], [0.22, 0.4, 0.22], [90, 0, 0], { parent: g, gloss: true });
      for (let s = -1; s <= 1; s++) b.p('torusThin', i % 2 ? NC : NM, [0, 0, s * 0.1], [0.24, 0.24, 4], null, { parent: g, glow: 2.4 });
      for (const sd of [-1, 1]) {
        const w = b.g([sd * 0.08, 0.12, 0], null, g);
        b.a(w, 'flap', { ax: 'z', amp: 0.6, sp: 18, ph: sd > 0 ? 0 : 3 });
        b.p('leaf', 0xbff8ff, [sd * 0.18, 0, 0], [0.18, 0.32, 1], [0, 0, sd * -70], { parent: w, glow: 1, opacity: 0.6 });
      }
    }, { sp: 1.3, dy: 0.5 });
    const ra = k.rad * 1.3 * Math.cos(Math.PI / 6);
    around(6, (a) => {
      const t = a + Math.PI / 6;
      b.p('box', NC, [Math.cos(t) * ra, 0.08, Math.sin(t) * ra], [k.rad * 1.3, 0.03, 0.08], [0, -t * R2D + 90, 0], { glow: 2.2 });
    });
    around(12, (a, i) => b.p('hex', i % 2 ? NM : NC, [Math.cos(a) * (k.rad + 0.25), 0.07, Math.sin(a) * (k.rad + 0.25)], [0.22, 0.03, 0.22], null, { glow: 2 }));
  },

  // ------------------------------------------------------------ Skypiercer Silo: Sugar Rush Silo
  silo(b, k, refs, H) {
    around(3, (a, i) => {
      const x = Math.cos(a) * (k.rad + 0.2), z = Math.sin(a) * (k.rad + 0.2);
      const rk = b.g([x, 0, z]);
      b.a(rk, 'bob', { amp: 0.04, sp: 2, ph: i });
      stripes(b, rk, [0, 0.1, 0], [0, 0, 0, 0, 0], 0.26, 0.36, [PINK, 0xfff6fa], [MINT, LEMON, SKY][i]);
      for (const q of [0, 1, 2, 3]) b.p('box', LEMON, [Math.cos(q * 1.57) * 0.3, 0.35, Math.sin(q * 1.57) * 0.3], [0.04, 0.5, 0.22], [0, -q * 90, 0], { parent: rk, gloss: true });
      b.p('sphere', SKY, [0, 1.25, 0.24], [0.14, 0.14, 0.06], null, { parent: rk, gloss: true });
      const fl = b.p('cone', 0xffb347, [0, -0.05, 0], [0.2, 0.3, 0.2], [180, 0, 0], { parent: rk, glow: 2.4 });
      b.a(fl, 'pulse', { amp: 0.3, sp: 9, ph: i });
    }, Math.PI / 6);
    around(3, (a, i) => {
      const x = Math.cos(a) * (k.rad + 0.35), z = Math.sin(a) * (k.rad + 0.35);
      b.p('cyl8', 0xfff6fa, [x, 0.6, z], [0.06, 1.2, 0.06], null, { gloss: true });
      const lp = b.g([x, 1.3, z]);
      b.a(lp, 'spin', { sp: 1 + i * 0.3 });
      b.p('cyl', [PINK, MINT, SKY][i], [0, 0, 0], [0.62, 0.08, 0.62], [90, 0, 0], { parent: lp, gloss: true });
      for (let r = 1; r <= 2; r++) b.p('torusThin', 0xfff6fa, [0, 0, 0.05], [0.2 * r, 0.2 * r, 4], null, { parent: lp });
    }, Math.PI / 6 + Math.PI / 3);
    around(10, (a, i) => b.p('hemi', [PINK, MINT, LEMON, SKY, 0xc08aff][i % 5], [Math.cos(a) * (k.rad + 0.6), 0, Math.sin(a) * (k.rad + 0.6)], [0.3, 0.3, 0.3], null, { gloss: true }));
    orbiters(b, 10, k.rad + 0.3, k.h * 0.6, (g, i) => b.p('capsule', [PINK, MINT, LEMON, SKY, 0xc08aff][i % 5], [0, 0, 0], [0.06, 0.18, 0.06], [i * 30, 0, 60], { parent: g, gloss: true }), { sp: 1.6, dy: 0.8, dr: 0.15, amp: 0.4 });
    b.p('torusThin', PINK, [0, 0.12, 0], [k.rad * 2.3, k.rad * 2.3, 5], [90, 0, 0], { gloss: true });
    around(16, (a) => b.p('box', 0xfff6fa, [Math.cos(a) * k.rad * 1.15, 0.2, Math.sin(a) * k.rad * 1.15], [0.04, 0.06, 0.2], [0, -a * R2D, 30]));
  },

  // ------------------------------------------------------------ Cinder Bellows: Obsidian Furnace
  bellows(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      H.shroud(b, mz, 0.8, 0.55, OBS);
      for (let j = 0; j < 3; j++) b.p('torusThin', MAGMA, [mz.p.x, mz.p.y, mz.p.z - 0.08 - j * 0.3], [0.6, 0.6, 4], null, { parent: mz.par, glow: 2.4 });
      const fl = b.p('cone', 0xffb347, [mz.p.x, mz.p.y, mz.p.z + 0.25], [0.32, 0.5, 0.32], [90, 0, 0], { parent: mz.par, glow: 2.8 });
      b.a(fl, 'pulse', { amp: 0.25, sp: 9 });
    }
    for (const sd of [-1, 1]) {
      const x = m.x + sd * k.yawHalf.x * 0.55, z = m.z - k.yawHalf.z * 0.7, y0 = k.yawTop.y - 0.3;
      b.p('cyl', OBS, [x, y0 + 0.6, z], [0.32, 1.2, 0.32], null, { parent: Y, gloss: true });
      b.p('torusThin', MAGMA, [x, y0 + 1.15, z], [0.36, 0.36, 4], [90, 0, 0], { parent: Y, glow: 2.4 });
      for (let i = 0; i < 3; i++) {
        const e = b.p('ico1', 0xff7a1a, [x, y0 + 1.4 + i * 0.3, z], 0.09, null, { parent: Y, glow: 3 });
        b.a(e, 'float', { amp: 0.15, sp: 2 + i, ph: i + sd });
      }
      const fp = b.g([m.x + sd * (k.yawHalf.x + 0.05), m.y, m.z - 0.1], null, Y);
      b.a(fp, 'swing', { ax: 'z', amp: 0.18, sp: 2.2, ph: sd > 0 ? 0 : 3.1 });
      b.p('box', OBS, [sd * 0.08, 0, 0], [0.1, 0.8, 1.0], [0, 0, sd * -10], { parent: fp, gloss: true });
      b.p('box', MAGMA, [sd * 0.14, 0, 0], [0.02, 0.6, 0.06], [0, 0, sd * -10], { parent: fp, glow: 2.4 });
    }
    b.p('ring', MAGMA, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 2.2 });
    crownRing(b, null, 10, k.rad + 0.25, 0, 'oct', OBS, [0.26, 0.9, 0.26], 16);
  },

  // ------------------------------------------------------------ Buzzsaw Thresher: Clockwork Reaper
  thresher(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    sideGear(b, Y, [m.x - (k.yawHalf.x + 0.1), m.y, m.z], 1.3, BRASS, 3);
    sideGear(b, Y, [m.x + k.yawHalf.x + 0.1, m.y, m.z], 1.3, BRASS, -3);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      H.shroud(b, mz, 0.6, 0.62, COPPER);
      b.p('torusThin', BRASS, [mz.p.x, mz.p.y, mz.p.z - 0.05], [0.7, 0.7, 4], null, { parent: mz.par, gloss: true });
    }
    for (const sd of [-1, 1]) {
      const sc = b.g([m.x + sd * 0.35, k.yawTop.y - 0.15, m.z - 0.2], [0, 0, sd * -10], Y);
      b.a(sc, 'swing', { ax: 'x', amp: 0.15, sp: 1.2, ph: sd });
      b.p('cyl8', STEEL, [0, 0.55, 0], [0.08, 1.1, 0.08], null, { parent: sc, gloss: true });
      b.p('blade', BRASS, [sd * 0.28, 1.08, 0.08], [0.18, 0.75, 0.05], [0, 0, sd * -80], { parent: sc, gloss: true });
      b.p('box', 0xffb347, [sd * 0.3, 1.02, 0.11], [0.5, 0.03, 0.02], [0, 0, sd * -8], { parent: sc, glow: 2 });
    }
    const st = [m.x, k.yawTop.y - 0.3, m.z - k.yawHalf.z * 0.75];
    b.p('cyl', COPPER, [st[0], st[1] + 0.5, st[2]], [0.28, 1.0, 0.28], null, { parent: Y, gloss: true });
    puffs(b, Y, [st[0], st[1] + 1.15, st[2]], 3);
    gauge(b, Y, [m.x, m.y + 0.2, m.z + k.yawHalf.z + 0.03], 0.2);
    b.p('torusThin', BRASS, [0, 0.13, 0], [k.rad * 2.35, k.rad * 2.35, 3], [90, 0, 0], { gloss: true });
    around(10, (a) => b.p('cyl8', STEEL, [Math.cos(a) * (k.rad + 0.05), 0.15, Math.sin(a) * (k.rad + 0.05)], [0.12, 0.1, 0.12]));
    orbiters(b, 3, k.rad + 0.55, 1.2, (g) => {
      const s = b.g([0, 0, 0], [90, 0, 0], g);
      b.a(s, 'spin', { ax: 'z', sp: 8 });
      b.p('gear', BRASS, [0, 0, 0], [0.42, 0.42, 0.06], null, { parent: s, gloss: true });
    }, { sp: 1.2, dy: 0.4 });
  },

  // ------------------------------------------------------------ Comet Archer: Jade Longbow
  archer(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), th = k.torsoHalf || k.yawHalf;
    const cr = H.onTop(b, k, Y, -0.08, [-15, 0, 0]);
    b.p('torusThin', GOLD, [0, 0, 0], [0.72, 0.72, 4], [90, 0, 0], { parent: cr, gloss: true });
    around(5, (a, i) => b.p('leaf', i % 2 ? JADE : 0xcfeedd, [(i - 2) * 0.08, 0.32, -0.12], [0.18, 0.75 - Math.abs(i - 2) * 0.1, 1], [-20, 0, (i - 2) * -16], { parent: cr, gloss: true }), 0);
    if (k.back) {
      const q = b.g([k.back.x + 0.15, k.back.y - 0.3, k.back.z - 0.15], [-18, 0, -18], Y);
      b.p('cyl', JADE_D, [0, 0, 0], [0.32, 0.9, 0.32], null, { parent: q, gloss: true });
      for (const y of [-0.3, 0.3]) b.p('torusThin', GOLD, [0, y, 0], [0.34, 0.34, 4], [90, 0, 0], { parent: q, gloss: true });
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 0.06;
        b.p('cyl8', 0xcfeedd, [x, 0.6, (i % 2) * 0.05], [0.03, 0.5, 0.03], null, { parent: q });
        b.p('leaf', i % 2 ? JADE : GOLD, [x, 0.85, (i % 2) * 0.05], [0.1, 0.2, 1], null, { parent: q, gloss: true });
      }
    }
    for (const sd of [-1, 1]) {
      const p = b.g([m.x + sd * (th.x + 0.15), m.y + th.y * 0.8, m.z], [0, 0, sd * -20], Y);
      b.p('hemi', JADE, [0, 0, 0], [0.48, 0.3, 0.48], null, { parent: p, gloss: true });
      b.p('torusThin', GOLD, [0, 0.01, 0], [0.5, 0.5, 4], [90, 0, 0], { parent: p, gloss: true });
    }
    for (let c = 0; c < 3; c++) for (let t = 0; t < 5; t++) {
      const s = b.p('sphere', t ? 0x8fffc0 : 0xe8fff4, [0, 1.3 + c * 0.45, 0], 0.16 - t * 0.025, null, { glow: 3 - t * 0.4, opacity: t ? 0.8 - t * 0.12 : 1 });
      b.a(s, 'orbit', { r: k.rad + 0.6, sp: 1.1, ph: c * 2.1 - t * 0.13, amp: 0.2 });
    }
    b.p('ring', 0x8fffc0, [0, 0.07, 0], [k.rad * 2.7, 1, k.rad * 2.7], null, { glow: 1.5 });
    b.p('torusThin', GOLD, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 3], [90, 0, 0], { gloss: true });
    around(6, (a) => {
      const g = radial(b, null, a, k.rad + 0.3, 0);
      b.p('cyl8', 0xcfeedd, [0, 0.3, 0], [0.04, 0.6, 0.04], [0, 0, -20], { parent: g });
      b.p('leaf', JADE, [-0.1, 0.58, 0], [0.12, 0.22, 1], [0, 0, -20], { parent: g, gloss: true });
    }, 0.4);
  },

  // ------------------------------------------------------------ Kunai Shade: Neon Shinobi
  kunai(b, k, refs, H) {
    const Y = refs.yaw;
    if (k.back) {
      const sw = b.g([k.back.x, k.back.y - 0.35, k.back.z - 0.12], null, Y);
      for (const [sd, col] of [[-1, NM], [1, NC]]) {
        const s = b.g([0, 0, 0], [0, 0, sd * 35], sw);
        b.p('box', ND, [0, -0.35, 0], [0.08, 0.35, 0.08], null, { parent: s });
        b.p('box', col, [0, 0.4, 0], [0.06, 1.2, 0.03], null, { parent: s, glow: 2.6 });
        b.p('box', ND, [0, -0.15, 0], [0.24, 0.05, 0.1], null, { parent: s });
      }
    }
    if (k.head) {
      const R = Math.max(0.2, k.headTop - 0.02);
      const band = b.g([0, k.headTop - 0.02 - R * 0.45, 0], null, k.head);
      b.p('torusThin', NC, [0, 0, 0], [R * 1.78, R * 1.78, 4], [90, 0, 0], { parent: band, glow: 2.6 });
      for (const sd of [-1, 1]) {
        const tail = b.g([sd * 0.08, 0, -R * 0.85], [10, 0, 0], band);
        b.a(tail, 'swing', { ax: 'y', amp: 0.3, sp: 2.2, ph: sd });
        b.p('box', NM, [sd * 0.04, -0.05, -0.38], [0.08, 0.03, 0.8], [0, sd * 12, 0], { parent: tail, glow: 2.2 });
      }
    }
    orbiters(b, 4, k.rad + 0.5, 1.3, (g, i) => {
      const s = b.g([0, 0, 0], [90, 0, 0], g);
      b.a(s, 'spin', { ax: 'z', sp: 9 });
      b.p('star4', i % 2 ? NC : NM, [0, 0, 0], 0.28, null, { parent: s, glow: 2.6 });
      b.p('cyl', ND, [0, 0, 0], [0.1, 0.05, 0.1], [90, 0, 0], { parent: s });
    }, { sp: 1.6, dy: 0.5 });
    b.p('ring', NM, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.8 });
    around(8, (a, i) => b.p('box', i % 2 ? NC : NM, [Math.cos(a) * k.rad * 1.1, 0.09, Math.sin(a) * k.rad * 1.1], [0.3, 0.02, 0.06], [0, -a * R2D + (i % 2) * 90, 0], { glow: 2.4 }));
    for (let i = 0; i < 2; i++) {
      const gh = b.p('sphere', i ? NM : NC, [0, 1.3, 0], [0.5, 1.2, 0.5], null, { glow: 0.8, opacity: 0.18 });
      b.a(gh, 'orbit', { r: k.rad + 0.15, sp: 2.4, ph: i * Math.PI, amp: 0.05 });
    }
  },

  // ------------------------------------------------------------ Harpoon Ballista: Clockwork Siege
  ballista(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k), mz = H.muz(refs);
    if (mz) {
      H.shroud(b, mz, 1.6, 0.2, BRASS);
      for (const sd of [-1, 1]) {
        const lb = b.g([mz.p.x + sd * 0.2, mz.p.y, mz.p.z - 0.55], [0, sd * -22, 0], mz.par);
        b.a(lb, 'fireSwing', { ax: 'y', amp: sd * 0.35 });
        b.p('box', BRASS, [sd * 0.7, 0, 0], [1.4, 0.12, 0.12], null, { parent: lb, gloss: true });
        b.p('box', COPPER, [sd * 1.42, 0, 0], [0.1, 0.24, 0.16], null, { parent: lb, gloss: true });
        b.p('box', 0x24262b, [sd * 0.75, 0, -0.55], [0.02, 0.02, 1.5], [0, sd * -42, 0], { parent: lb });
      }
    }
    sideGear(b, Y, [m.x - (k.yawHalf.x + 0.1), m.y, m.z - 0.2], 1.0, BRASS, 0.8);
    sideGear(b, Y, [m.x + k.yawHalf.x + 0.1, m.y, m.z - 0.2], 1.0, BRASS, -0.8);
    const bo = b.g([m.x, k.yawTop.y - 0.2, m.z - k.yawHalf.z * 0.7], null, Y);
    b.p('cyl', COPPER, [0, 0.2, 0], [0.7, 0.6, 0.7], [0, 0, 90], { parent: bo, gloss: true });
    for (const x of [-0.25, 0.25]) b.p('torusThin', BRASS, [x, 0.2, 0], [0.72, 0.72, 4], [0, 90, 0], { parent: bo, gloss: true });
    b.p('cyl', STEEL, [0.2, 0.7, 0], [0.16, 0.6, 0.16], null, { parent: bo });
    puffs(b, bo, [0.2, 1.1, 0], 3);
    gauge(b, bo, [-0.2, 0.25, 0.36], 0.16);
    for (const sd of [-1, 1]) for (let i = 0; i < 2; i++) {
      const h = b.g([m.x + sd * (k.yawHalf.x * 0.5 + 0.05 + i * 0.14), m.y + 0.35, m.z], [90, 0, 0], Y);
      b.p('cyl8', STEEL, [0, 0, 0], [0.04, 1.2, 0.04], null, { parent: h });
      b.p('cone', BRASS, [0, 0.66, 0], [0.12, 0.24, 0.12], null, { parent: h, gloss: true });
    }
    b.p('torusThin', BRASS, [0, 0.13, 0], [k.rad * 2.35, k.rad * 2.35, 3], [90, 0, 0], { gloss: true });
    around(12, (a) => b.p('cyl8', STEEL, [Math.cos(a) * (k.rad + 0.05), 0.15, Math.sin(a) * (k.rad + 0.05)], [0.12, 0.1, 0.12]));
  },

  // ------------------------------------------------------------ Cryo Battery: Crystal Cryovault
  cryo(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      H.shroud(b, mz, 0.8, 0.5, CRY);
      for (let j = 0; j < 3; j++) b.p('torusThin', CRY2, [mz.p.x, mz.p.y, mz.p.z - 0.1 - j * 0.28], [0.56, 0.56, 4], null, { parent: mz.par, glow: 2 });
    }
    for (const sd of [-1, 1]) {
      const t = b.g([m.x + sd * (k.yawHalf.x * 0.7 + 0.15), m.y + 0.1, m.z - k.yawHalf.z * 0.6], null, Y);
      b.p('capsule', CRY, [0, 0, 0], [0.5, 1.0, 0.5], null, { parent: t, gloss: true, opacity: 0.7 });
      const core = b.p('sphere', 0x9fe0ff, [0, 0, 0], 0.18, null, { parent: t, glow: 2.8 });
      b.a(core, 'pulse', { amp: 0.25, sp: 3, ph: sd });
      for (const y of [-0.3, 0.3]) b.p('torusThin', CRY2, [0, y, 0], [0.52, 0.52, 4], [90, 0, 0], { parent: t, glow: 1.6 });
    }
    const cr = H.onTop(b, k, Y, -0.05);
    around(8, (a, i) => b.p('oct', i % 2 ? CRY : CRY2, [Math.cos(a) * 0.32, 0.25 + (i % 2) * 0.1, Math.sin(a) * 0.32], [0.12, 0.55 + (i % 2) * 0.25, 0.12], [Math.sin(a) * 16, 0, -Math.cos(a) * 16], { parent: cr, glow: 1.4 }));
    orbiters(b, 6, k.rad + 0.35, 0.9, (g, i) => b.p('sphere', 0xffffff, [0, 0, 0], 0.26 + (i % 3) * 0.06, null, { parent: g, opacity: 0.4, soft: true }), { sp: 0.5, dy: 0.6, amp: 0.3 });
    crownRing(b, null, 12, k.rad + 0.25, 0, 'oct', (i) => (i % 2 ? CRY : CRY2), [0.2, 0.8, 0.2], 15, { glow: 0.6 });
    b.p('ring', CRY2, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.6 });
  },

  // ------------------------------------------------------------ Thunder Gong: Porcelain Gong
  gong(b, k, refs, H) {
    const m0 = refs.muzzles[0];
    if (m0 && m0.parent) {
      const sb = b.g([0, 0, -0.07], null, m0.parent);
      b.a(sb, 'spin', { ax: 'z', sp: 0.3 });
      around(18, (a, i) => b.p('blade', i % 2 ? GOLD : COB, [Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0], [0.1, i % 2 ? 0.5 : 0.34, 0.03], [0, 0, a * R2D - 90], { parent: sb, gloss: true }));
    }
    const fh = Math.max(3.0, k.h + 0.3);
    for (const sd of [-1, 1]) {
      const x = sd * 1.3;
      b.p('cyl8', PORC, [x, fh / 2, 0], [0.24, fh, 0.24], null, { gloss: true });
      for (let i = 1; i <= 4; i++) b.p('torusThin', COB, [x, (fh * i) / 5, 0], [0.28, 0.28, 4], [90, 0, 0], { gloss: true });
      b.p('cone', COB, [sd * 1.75, fh + 0.12, 0], [0.14, 0.35, 0.14], [0, 0, sd * -55], { gloss: true });
      const ts = b.g([sd * 1.05, fh - 0.12, 0.15]);
      b.a(ts, 'swing', { ax: 'z', amp: 0.15, sp: 1.4, ph: sd });
      b.p('box', RUBY, [0, -0.3, 0], [0.03, 0.6, 0.03], null, { parent: ts });
      b.p('cone', GOLD, [0, -0.62, 0], [0.14, 0.22, 0.14], [180, 0, 0], { parent: ts, gloss: true });
    }
    b.p('box', COB, [0, fh + 0.05, 0], [3.3, 0.2, 0.5], null, { gloss: true });
    b.p('box', PORC, [0, fh - 0.18, 0], [2.8, 0.14, 0.36], null, { gloss: true });
    b.p('sphere', GOLD, [0, fh + 0.3, 0], 0.16, null, { gloss: true });
    for (let i = 0; i < 3; i++) {
      const r = b.p('ring', i % 2 ? COB : 0x6a8aff, [0, 0.07 + i * 0.005, 0], [k.rad * (1.8 + i * 0.5), 1, k.rad * (1.8 + i * 0.5)], null, { glow: 1.2 + i * 0.3 });
      b.a(r, 'firePulse', { amp: 0.25 + i * 0.1 });
    }
    orbiters(b, 5, k.rad + 0.6, 1.2, (g, i) => {
      b.p('cyl', PORC, [0, 0, 0], [0.4, 0.04, 0.4], [70, 0, 0], { parent: g, gloss: true });
      b.p('torusThin', COB, [0, 0, 0], [0.32, 0.32, 4], [-20, 0, 0], { parent: g });
    }, { sp: 0.6, dy: 0.6 });
  },

  // ------------------------------------------------------------ Tar Pitcher: Magma Trebuchet
  tarpit(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let i = 0; i < refs.muzzles.length; i++) {
      const mz = H.muz(refs, i);
      if (!mz) continue;
      const lv = b.p('sphere', 0xff7a1a, [mz.p.x, mz.p.y - 0.1, mz.p.z], [0.5, 0.22, 0.5], null, { parent: mz.par, glow: 2.6 });
      b.a(lv, 'pulse', { amp: 0.12, sp: 5 });
      for (let j = 0; j < 3; j++) b.p('cone', MAGMA, [mz.p.x + (j - 1) * 0.15, mz.p.y - 0.45, mz.p.z], [0.07, 0.2, 0.07], [180, 0, 0], { parent: mz.par, glow: 2.4 });
    }
    const skirt = b.g([m.x, 0.35, m.z], null, Y);
    around(10, (a, i) => {
      const g = radial(b, skirt, a, wide(k) * 0.95, 0);
      b.p('box', OBS, [0.04, 0, 0], [0.1, 0.5, 0.34], [0, 0, -20], { parent: g, gloss: true });
      if (i % 2) b.p('box', MAGMA, [0.1, 0, 0], [0.02, 0.36, 0.06], [0, 0, -20], { parent: g, glow: 2.4 });
    });
    const cau = b.g([-0.95, 0, -0.5], null, Y);
    around(3, (a) => b.p('cyl8', OBS, [Math.cos(a) * 0.3, 0.2, Math.sin(a) * 0.3], [0.06, 0.4, 0.06], null, { parent: cau }));
    b.p('sphere', OBS, [0, 0.62, 0], [0.8, 0.6, 0.8], null, { parent: cau, gloss: true });
    b.p('cyl', 0xff7a1a, [0, 0.84, 0], [0.66, 0.03, 0.66], null, { parent: cau, glow: 2.6 });
    for (let i = 0; i < 3; i++) {
      const bb = b.p('hemi', 0xffb347, [Math.cos(i * 2) * 0.18, 0.85, Math.sin(i * 2) * 0.18], 0.1, null, { parent: cau, glow: 2.4 });
      b.a(bb, 'pulse', { amp: 0.4, sp: 5 + i, ph: i });
    }
    puffs(b, cau, [0, 1.2, 0], 4, 0x3a3038, 0.55);
    b.p('ring', MAGMA, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 2.2 });
    crownRing(b, null, 10, k.rad + 0.25, 0, 'oct', OBS, [0.26, 0.9, 0.26], 16);
  },

  // ------------------------------------------------------------ Bellhammer Paladin: Gilded Crusader
  paladin(b, k, refs, H) {
    const Y = refs.yaw;
    if (k.back) for (const sd of [-1, 1]) {
      for (let j = 0; j < 2; j++) {
        const w = b.g([k.back.x + sd * 0.15, k.back.y - 0.1 - j * 0.35, k.back.z - 0.08], [0, sd * 20, sd * (25 - j * 35)], Y);
        b.a(w, 'flap', { ax: 'y', amp: 0.14, sp: 1.2, ph: sd > 0 ? 0 : 3.1 });
        wing(b, w, sd, 6, 1.0 - j * 0.2, [MARBLE, MARBLE, GOLD], { tipGlow: 1.4 });
      }
    }
    const hal = H.onTop(b, k, Y, 0.2, null, -0.35);
    b.a(hal, 'spin', { ax: 'z', sp: 0.4 });
    b.p('torusThin', GOLD, [0, 0, 0], [1.4, 1.4, 4], null, { parent: hal, gloss: true, glow: 0.8 });
    around(16, (a, i) => b.p('blade', i % 2 ? GOLD : 0xfff0b0, [Math.cos(a) * 0.9, Math.sin(a) * 0.9, 0], [0.07, i % 2 ? 0.36 : 0.22, 0.03], [0, 0, a * R2D - 90], { parent: hal, glow: i % 2 ? 0 : 2.2, gloss: true }));
    const mz = refs.muzzles[0];
    if (mz && mz.parent) {
      const o = b.g([mz.position.x, mz.position.y, mz.position.z], null, mz.parent);
      b.a(o, 'spin', { ax: 'y', sp: 1.5 });
      b.p('torusThin', GOLD, [0, 0, 0], [1.0, 1.0, 4], [70, 0, 0], { parent: o, glow: 1.6 });
      b.p('torusThin', 0xfff0b0, [0, 0, 0], [1.2, 1.2, 3], [-50, 30, 0], { parent: o, glow: 2 });
    }
    around(4, (a) => {
      const x = Math.cos(a) * (k.rad + 0.3), z = Math.sin(a) * (k.rad + 0.3);
      b.p('cyl8', MARBLE, [x, 0.75, z], [0.26, 1.5, 0.26], null, { gloss: true });
      b.p('box', GOLD, [x, 1.55, z], [0.38, 0.1, 0.38], null, { gloss: true });
      b.p('sphere', 0xfff0b0, [x, 1.72, z], 0.12, null, { glow: 2.4 });
    }, Math.PI / 4);
    const sig = b.g([0, 0.07, 0]);
    b.a(sig, 'spin', { sp: 0.25 });
    b.p('ring', GOLD, [0, 0, 0], [k.rad * 2.6, 1, k.rad * 2.6], null, { parent: sig, glow: 1.4 });
    around(12, (a, i) => b.p('box', i % 2 ? GOLD : 0xfff0b0, [Math.cos(a) * k.rad * 1.1, 0.01, Math.sin(a) * k.rad * 1.1], [0.42, 0.02, 0.08], [0, -a * R2D, 0], { parent: sig, glow: 1.8 }));
  },

  // ------------------------------------------------------------ Gloom Alchemist: Candy Chemist
  alchemist(b, k, refs, H) {
    const Y = refs.yaw;
    if (k.back) {
      const fk = b.g([k.back.x, k.back.y - 0.35, k.back.z - 0.32], null, Y);
      b.p('sphere', 0xffd8ec, [0, 0, 0], 0.62, null, { parent: fk, gloss: true, opacity: 0.55 });
      const liq = b.p('sphere', PINK, [0, -0.08, 0], [0.5, 0.42, 0.5], null, { parent: fk, glow: 1.6 });
      b.a(liq, 'pulse', { amp: 0.06, sp: 3 });
      b.p('cyl', 0xffd8ec, [0, 0.42, 0], [0.22, 0.3, 0.22], null, { parent: fk, gloss: true, opacity: 0.6 });
      b.p('cyl', 0xc8925a, [0, 0.6, 0], [0.24, 0.12, 0.24], null, { parent: fk });
      for (const sd of [-1, 1]) b.p('cyl8', MINT, [sd * 0.3, 0.3, 0.2], [0.05, 0.55, 0.05], [0, 0, sd * 40], { parent: fk, gloss: true });
      for (let i = 0; i < 4; i++) {
        const bb = b.p('sphere', 0xfff6fa, [Math.cos(i * 2) * 0.12, 0.75 + i * 0.22, Math.sin(i * 2) * 0.12], 0.06 + i * 0.015, null, { parent: fk, opacity: 0.7, glow: 0.8 });
        b.a(bb, 'float', { amp: 0.1, sp: 2, ph: i });
      }
    }
    const cr = H.onTop(b, k, Y, 0);
    b.p('cyl8', 0xfff6fa, [0.15, 0.3, 0], [0.04, 0.6, 0.04], [0, 0, -10], { parent: cr });
    const lp = b.g([0.2, 0.68, 0], null, cr);
    b.a(lp, 'spin', { ax: 'z', sp: 1 });
    b.p('cyl', PINK, [0, 0, 0], [0.4, 0.06, 0.4], [90, 0, 0], { parent: lp, gloss: true });
    for (let r = 1; r <= 2; r++) b.p('torusThin', 0xfff6fa, [0, 0, 0.04], [0.13 * r, 0.13 * r, 4], null, { parent: lp });
    orbiters(b, 5, k.rad + 0.5, 1.3, (g, i) => {
      const c = [PINK, MINT, LEMON, SKY, 0xc08aff][i];
      b.p('sphere', 0xfff6fa, [0, 0, 0], 0.22, null, { parent: g, gloss: true, opacity: 0.55 });
      b.p('sphere', c, [0, -0.03, 0], 0.16, null, { parent: g, glow: 1.6 });
      b.p('cyl', 0xfff6fa, [0, 0.22, 0], [0.08, 0.14, 0.08], null, { parent: g, opacity: 0.6 });
      b.p('cyl', 0xc8925a, [0, 0.31, 0], [0.09, 0.05, 0.09], null, { parent: g });
    }, { sp: 0.9, dy: 0.5 });
    around(12, (a, i) => b.p('hemi', [PINK, MINT, LEMON, SKY][i % 4], [Math.cos(a) * (k.rad + 0.25), 0, Math.sin(a) * (k.rad + 0.25)], [0.28, 0.26, 0.28], null, { gloss: true }));
    for (let i = 0; i < 8; i++) {
      const bb = b.p('sphere', 0xfff6fa, [Math.cos(i * 0.8) * (k.rad * 0.9), 0.4 + (i % 4) * 0.5, Math.sin(i * 0.8) * (k.rad * 0.9)], 0.07 + (i % 3) * 0.03, null, { opacity: 0.6, glow: 0.8 });
      b.a(bb, 'float', { amp: 0.25, sp: 1.5, ph: i });
    }
    b.p('torusThin', PINK, [0, 0.1, 0], [k.rad * 2.2, k.rad * 2.2, 5], [90, 0, 0], { gloss: true });
  },

  // ------------------------------------------------------------ Chainbinder: Void Jailer
  binder(b, k, refs, H) {
    const Y = refs.yaw, m = mid(k);
    for (let c = 0; c < 2; c++) {
      const g = b.g([0, 1.2 + c * 0.7, 0], [c ? 18 : -14, 0, c ? -10 : 12]);
      b.a(g, 'spin', { sp: c ? -0.8 : 0.6 });
      const R = k.rad + 0.45 + c * 0.25;
      around(22, (a, i) => b.p('torusThin', i % 2 ? VIO : 0x5a4a7a, [Math.cos(a) * R, 0, Math.sin(a) * R], [0.24, 0.16, 3], [0, -a * R2D + (i % 2 ? 90 : 0), 0], { glow: i % 2 ? 2 : 0, gloss: true, parent: g }));
    }
    if (k.back) {
      const st = b.g([k.back.x + 0.25, 0, k.back.z - 0.25], [-6, 0, 0], Y);
      const H2 = k.back.y * 2 + 0.6;
      b.p('cyl8', 0x1a1024, [0, H2 / 2, 0], [0.08, H2, 0.08], null, { parent: st, gloss: true });
      b.p('box', 0x1a1024, [0, H2 - 0.1, 0], [0.9, 0.07, 0.07], null, { parent: st });
      for (const sd of [-1, 1]) {
        const ln = b.g([sd * 0.4, H2 - 0.12, 0], null, st);
        b.a(ln, 'swing', { ax: 'x', amp: 0.18, sp: 1.3, ph: sd });
        b.p('box', 0x5a4a7a, [0, -0.15, 0], [0.02, 0.3, 0.02], null, { parent: ln });
        b.p('oct', 0x1a1024, [0, -0.42, 0], [0.26, 0.34, 0.26], null, { parent: ln, gloss: true });
        b.p('sphere', VIO, [0, -0.42, 0], 0.1, null, { parent: ln, glow: 3 });
      }
    }
    const cage = b.g([m.x, m.y, m.z], null, Y);
    for (let i = 0; i < 3; i++) {
      const r = b.g([0, 0, 0], [0, i * 60, 0], cage);
      b.a(r, 'spin', { ax: 'y', sp: 0.4 });
      b.p('torusThin', VIO, [0, 0, 0], [wide(k) * 2.8, wide(k) * 3.2, 2], null, { parent: r, glow: 1.6, opacity: 0.7 });
    }
    orbiters(b, 4, k.rad + 0.8, 1.5, (g, i) => {
      b.p('box', 0x1a1024, [0, 0, 0], [0.32, 0.28, 0.14], null, { parent: g, gloss: true });
      b.p('torusThin', 0x5a4a7a, [0, 0.18, 0], [0.24, 0.3, 4], null, { parent: g, gloss: true });
      b.p('sphere', VIO, [0, 0, 0.08], 0.05, null, { parent: g, glow: 3 });
    }, { sp: -0.6, dy: 0.5 });
    b.p('ring', VIO, [0, 0.07, 0], [k.rad * 2.8, 1, k.rad * 2.8], null, { glow: 1.8 });
    around(6, (a) => b.p('tri', ICE, [Math.cos(a) * k.rad * 1.15, 0.09, Math.sin(a) * k.rad * 1.15], [0.36, 0.36, 0.36], [-90, 0, -a * R2D], { glow: 2.2 }));
  },
};
