// Building kit for enemy models (v1.1.5). Enemies face +Z and stand on y=0 (flyers are centred
// on y=0). Animation tracks read ctx.walk (stride phase), ctx.act/ctx.kind (ability poses:
// 'stomp' | 'summon' | 'snipe' | 'roar' | 'curse' | 'shield' | 'bash'), ctx.hit and ctx.p2.
export { INK, GOLD, WHITE, TAU, R2D, rnd, around, ring } from './kit.js';
import { INK, around, orb as orbHi, rnd } from './kit.js';

// Enemies use a lighter sphere (they are small on screen and numerous).
export function orb(b, col, pos, d, parent, o = {}) {
  return orbHi(b, col, pos, d, parent, { geo: 'orbLo', ...o });
}

const PI = Math.PI;

// Small glossy bead eyes with a sparkle (cute critters).
export function beadEyes(b, parent, o = {}) {
  const s = o.s ?? 1, sep = (o.sep ?? 0.16) * s;
  const g = b.g(o.pos || [0, 0, 0], null, parent);
  if (o.blink !== false) b.a(g, 'blink', { r: rnd(2.5, 5) });
  for (const sd of [-1, 1]) {
    b.p('sphere', o.col ?? INK, [sd * sep, 0, 0], [0.13 * s, 0.18 * s, 0.08 * s], [0, sd * 18, 0], { parent: g, gloss: true, shadow: false });
    b.p('sphere', 0xffffff, [sd * sep + 0.025 * s, 0.04 * s, 0.035 * s], 0.045 * s, null, { parent: g, glow: 1.5, shadow: false });
    if (o.brow !== undefined) b.p('box', o.brow, [sd * sep, 0.13 * s, 0.01], [0.16 * s, 0.04 * s, 0.04 * s], [0, sd * 18, -sd * (o.browTilt ?? 18)], { parent: g, shadow: false });
  }
  return g;
}

// Glowing slit / ember eyes (machines, obsidian, ruins).
export function glowEyes(b, parent, o = {}) {
  const s = o.s ?? 1, sep = (o.sep ?? 0.15) * s;
  const g = b.g(o.pos || [0, 0, 0], null, parent);
  if (o.blink !== false) b.a(g, 'blink', { r: rnd(3, 6) });
  const n = o.count ?? 2;
  const xs = n === 1 ? [0] : n === 3 ? [-1, 0, 1] : [-1, 1];
  for (const sd of xs) {
    const geo = o.geo ?? 'box';
    const sc = o.size ?? (geo === 'box' ? [0.15 * s, 0.06 * s, 0.04 * s] : [0.1 * s, 0.1 * s, 0.05 * s]);
    b.p(geo, o.col ?? 0xff8a3a, [sd * sep, sd === 0 ? 0.08 * s : 0, 0], sc, [0, sd * 15, -sd * (o.tilt ?? 10)], { parent: g, glow: o.glow ?? 2.6, shadow: false });
  }
  return g;
}

// Two-joint leg: hip swings with the stride, knee bends on the forward swing.
export function leg(b, parent, pos, o = {}) {
  const len = o.len ?? 0.8, th = o.th ?? 0.22, ph = o.ph ?? 0, amp = o.amp ?? 0.55;
  const col = o.col ?? 0x888888;
  const hip = b.g(pos, o.rot || null, parent);
  b.a(hip, 'walk', { ax: 'x', amp, ph });
  const seg = (p, y, h) => {
    if (o.geo && o.geo !== 'orb') return b.p(o.geo, col, [0, y, 0], [th, h, th], null, { parent: p, flat: !!o.flat, gloss: !o.flat });
    return orb(b, col, [0, y, 0], [th, h, th], p);
  };
  seg(hip, -len * 0.24, len * 0.46);
  const knee = b.g([0, -len * 0.5, 0], null, hip);
  b.a(knee, 'walkBend', { ax: 'x', amp: o.bend ?? amp * 1.1, ph: ph - PI / 2 });
  if (o.joint !== false) orb(b, o.jointCol ?? col, [0, 0, 0], th * 1.15, knee, o.flat ? { geo: 'dod', flat: true } : {});
  seg(knee, -len * 0.25, len * 0.44);
  if (o.foot !== false) {
    const fc = o.footCol ?? col;
    if (o.footGeo === 'box') b.p('box', fc, [0, -len * 0.5 + 0.05, 0.06], [th * 1.4, 0.12, th * 2], null, { parent: knee, flat: !!o.flat, gloss: !o.flat });
    else b.p('hemi', fc, [0, -len * 0.5, 0.05], [th * 1.5, th * 1.2, th * 2], null, { parent: knee, gloss: !o.flat, flat: !!o.flat });
  }
  if (o.claws) for (let i = -1; i <= 1; i++) b.p('cone', o.claws, [i * th * 0.4, -len * 0.5 + 0.04, th * 1.1], [0.05, 0.16, 0.05], [90, 0, 0], { parent: knee, shadow: false });
  return { hip, knee };
}

// Arm: outer group performs ability poses, inner group swings with the stride.
export function arm(b, parent, pos, o = {}) {
  const len = o.len ?? 0.8, th = o.th ?? 0.2, sd = o.sd ?? 1, col = o.col ?? 0x888888;
  const sh = b.g(pos, o.rot || [0, 0, sd * (o.spread ?? 12)], parent);
  if (o.act) for (const a of o.act) b.a(sh.children.length ? sh : sh, 'act', a);
  const sw = b.g([0, 0, 0], null, sh);
  b.a(sw, 'walk', { ax: 'x', amp: o.swing ?? 0.45, ph: (o.ph ?? 0) + PI });
  const seg = (p, y, h, c) => {
    if (o.geo && o.geo !== 'orb') return b.p(o.geo, c, [0, y, 0], [th, h, th], null, { parent: p, flat: !!o.flat, gloss: !o.flat });
    return orb(b, c, [0, y, 0], [th, h, th], p);
  };
  if (o.shoulder !== false) orb(b, o.shoulderCol ?? col, [0, 0, 0], th * 1.6, sw, o.flat ? { geo: 'dod', flat: true } : {});
  seg(sw, -len * 0.27, len * 0.42, col);
  const el = b.g([0, -len * 0.52, 0], [-(o.elbow ?? 18), 0, 0], sw);
  seg(el, -len * 0.22, len * 0.4, o.foreCol ?? col);
  const hand = b.g([0, -len * 0.48, 0], null, el);
  if (o.fist !== false) {
    if (o.flat) b.p('dod', o.fistCol ?? col, [0, 0, 0], th * (o.fistK ?? 1.7), null, { parent: hand, flat: true });
    else orb(b, o.fistCol ?? col, [0, 0, 0], th * (o.fistK ?? 1.6), hand);
  }
  return { sh, sw, el, hand };
}

// Flapping wing built from leaves / membranes / insect panels.
export function wing(b, parent, pos, sd, o = {}) {
  const pv = b.g(pos, o.rot || null, parent);
  b.a(pv, 'flap', { ax: o.ax ?? 'z', amp: o.amp ?? 0.6, sp: o.sp ?? 8, ph: sd > 0 ? 0 : PI });
  const sz = o.size ?? 1, col = o.col ?? 0xffffff;
  if (o.style === 'membrane') {
    b.p('cyl8', o.bone ?? 0x3a2a3a, [sd * 0.5 * sz, 0.12 * sz, 0], [0.06, 1.0 * sz, 0.06], [0, 0, sd * -80], { parent: pv });
    for (let k = 0; k < 3; k++) b.p('blade', col, [sd * (0.42 + k * 0.12) * sz, -0.08 * sz - k * 0.12 * sz, -k * 0.12 * sz], [0.55 * sz, 0.9 * sz - k * 0.15 * sz, 1.2], [90, 0, sd * (-60 + k * 22)], { parent: pv, glow: o.glow, side: 2 });
  } else if (o.style === 'insect') {
    b.p('sphere', col, [sd * 0.55 * sz, 0, 0.1 * sz], [1.0 * sz, 0.06, 0.55 * sz], [0, sd * 12, 0], { parent: pv, glow: o.glow, opacity: o.opacity });
    b.p('sphere', o.col2 ?? col, [sd * 0.45 * sz, 0, -0.32 * sz], [0.75 * sz, 0.05, 0.42 * sz], [0, -sd * 15, 0], { parent: pv, glow: o.glow, opacity: o.opacity });
    if (o.spots) b.p('sphere', o.spots, [sd * 0.7 * sz, 0.04, 0.12 * sz], [0.26 * sz, 0.04, 0.26 * sz], null, { parent: pv, glow: o.spotGlow });
  } else {
    for (let k = 0; k < (o.n ?? 3); k++) b.p('leaf', k ? (o.col2 ?? col) : col, [sd * (0.4 + k * 0.06) * sz, 0.12 * sz - k * 0.18 * sz, -k * 0.08 * sz], [0.42 * sz, (0.95 - k * 0.18) * sz, 1.1], [90, 0, sd * (-70 + k * 22)], { parent: pv, glow: o.glow });
  }
  return pv;
}

// Dangling / trailing chain (tails, tentacles, necks): two swinging joints.
export function chain(b, parent, pos, o = {}) {
  const n = o.n ?? 4, step = o.step ?? [0, -0.25, 0], d0 = o.d ?? 0.24, taper = o.taper ?? 0.8;
  const half = Math.ceil(n / 2);
  let p = b.g(pos, o.rot || null, parent);
  b.a(p, o.walk ? 'stride' : 'swing', { ax: o.ax ?? 'x', amp: o.amp ?? 0.25, sp: o.sp ?? 2, ph: o.ph ?? 0, r: o.r ?? 1 });
  const root = p;
  let tip = null;
  for (let k = 0; k < n; k++) {
    if (k === half) {
      p = b.g([step[0] * half, step[1] * half, step[2] * half], null, p);
      b.a(p, o.walk ? 'stride' : 'swing', { ax: o.ax ?? 'x', amp: (o.amp ?? 0.25) * 1.3, sp: o.sp ?? 2, ph: (o.ph ?? 0) + 0.9, r: o.r ?? 1 });
    }
    const kk = k >= half ? k - half : k;
    const d = d0 * Math.pow(taper, k);
    const last = k === n - 1;
    const col = last && o.tipCol !== undefined ? o.tipCol : k % 2 && o.col2 !== undefined ? o.col2 : o.col;
    const geo = o.geo ?? 'orb';
    tip = b.p(geo, col, [step[0] * (kk + 0.5), step[1] * (kk + 0.5), step[2] * (kk + 0.5)], o.flat ? d * 1.2 : d, null, { parent: p, gloss: !o.flat && geo === 'orb', flat: !!o.flat, glow: last ? o.tipGlow : o.glow, shadow: false });
  }
  return { root, tip, end: p };
}

// Soft smoke puffs rising from a vent.
export function puffs(b, parent, pos, col = 0x6b6f78, n = 2, s = 1) {
  for (let i = 0; i < n; i++) {
    const p = b.p('sphere', col, [pos[0], pos[1] + i * 0.25 * s, pos[2]], (0.22 - i * 0.05) * s, null, { parent, soft: true, shadow: false });
    b.a(p, 'float', { amp: 0.08 * s, sp: 1.4 + i });
    b.a(p, 'pulse', { amp: 0.25, sp: 2 + i });
  }
}

// Ring of orbiting bits (one spinning group).
export function orbiters(b, parent, pos, n, r, fn, o = {}) {
  const g = b.g(pos, o.rot || null, parent);
  b.a(g, o.p2 ? 'p2spin' : 'spin', { ax: o.ax ?? 'y', sp: o.sp ?? 1.2, r: o.p2 ?? 1 });
  around(n, (a, i) => fn(g, [Math.cos(a) * r, 0, Math.sin(a) * r], a, i));
  if (o.bob) b.a(g, 'bob', { amp: o.bob, sp: 1.3 });
  return g;
}

// Glowing pulsing core.
export function core(b, parent, pos, col, d, o = {}) {
  const c = b.p(o.geo ?? 'sphere', col, pos, d, o.rot || null, { parent, glow: o.glow ?? 2.6, shadow: false });
  b.a(c, 'pulse', { amp: o.amp ?? 0.12, sp: o.sp ?? 3 });
  return c;
}

// Holds an item upright in an arm() hand: cancels the elbow/arm tilt and moves it in front.
export function grip(b, hand, tilt, z = 0.2, y = 0) {
  return b.g([0, y, z], [tilt, 0, 0], hand);
}
