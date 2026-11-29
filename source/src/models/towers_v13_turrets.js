// 1.3 TURRETS: Gatling Hive, Skypiercer Silo, Cinder Bellows, Buzzsaw Thresher, Nova Cannon,
// Solar Mirror Array (offense) and Harpoon Ballista, Cryo Battery, Thunder Gong, Tar Pitcher (defense).
// Every upgrade level adds a visible change.
import { INK, GOLD, WHITE, IRON, IRON_D, STEEL, WOOD, WOOD_D, STONE, STONE_D, TAU, R2D, rnd, around, orb, ring, muzzleAt, goldTrim, baseMech, baseWood } from './kit.js';

export const T = {};

const puff = (b, parent, pos, col = 0x8a8f98, n = 2, s = 1) => {
  for (let i = 0; i < n; i++) {
    const p = b.p('sphere', col, [pos[0], pos[1] + i * 0.25 * s, pos[2]], (0.22 - i * 0.05) * s, null, { parent, soft: true, shadow: false });
    b.a(p, 'float', { amp: 0.08 * s, sp: 1.4 + i });
    b.a(p, 'pulse', { amp: 0.25, sp: 2 + i });
  }
};
const lamp = (b, parent, pos, col = 0xff3a3a, r = 1) => {
  const l = b.p('sphere', col, pos, 0.09, null, { parent, glow: 3, shadow: false });
  b.a(l, 'blink', { r });
  return l;
};

// ============================================================ GATLING HIVE (offense turret)
T.hive = (b, L, raw = L) => {
  const y = baseMech(b, 0xffb020, 1.2, L);
  const AMB = 0xffb020, AMB2 = 0xd98a10, BLK = 0x2a2420, WAX = 0xffe08a, gold = L >= 6;
  // striped turntable
  b.p('cyl', BLK, [0, y + 0.12, 0], [1.9, 0.24, 1.9]);
  around(12, (a, i) => b.p('box', i % 2 ? AMB : BLK, [Math.cos(a) * 0.95, y + 0.12, Math.sin(a) * 0.95], [0.48, 0.25, 0.06], [0, -a * R2D + 90, 0], { shadow: false }));
  const yaw = b.g([0, y + 0.26, 0]);
  // hexagonal honeycomb body
  b.p('hex', AMB, [0, 0.55, -0.1], [1.35, 0.95, 1.25], [0, 30, 0], { parent: yaw, flat: true, gloss: true });
  for (let k = 0; k < 2; k++) b.p('hex', BLK, [0, 0.3 + k * 0.5, -0.1], [1.38, 0.08, 1.28], [0, 30, 0], { parent: yaw, flat: true, shadow: false });
  const cells = L >= 2 ? 2 : 1;
  for (const sd of [-1, 1]) for (let r = 0; r < cells; r++) for (let c = 0; c < 3; c++) {
    b.p('hex', AMB2, [sd * 0.69, 0.42 + r * 0.26 + (c % 2) * 0.13, -0.45 + c * 0.3], [0.24, 0.05, 0.24], [0, 0, 90], { parent: yaw, flat: true, shadow: false });
  }
  if (L >= 2) around(6, (a) => b.p('hex', AMB2, [Math.cos(a) * 0.4, 1.05, Math.sin(a) * 0.38 - 0.1], [0.3, 0.06, 0.3], null, { parent: yaw, flat: true, shadow: false }));
  // wax drips
  if (L >= 1) for (let i = 0; i < 5; i++) b.p('capsule', WAX, [-0.5 + i * 0.25, 0.95 - (i % 2) * 0.1, 0.42], [0.08, 0.12, 0.08], null, { parent: yaw, gloss: true, shadow: false });
  // antennae
  for (const sd of [-1, 1]) {
    const an = b.g([sd * 0.25, 1.05, 0.15], [-20, 0, -sd * 25], yaw);
    b.a(an, 'swing', { ax: 'x', amp: 0.18, sp: 3, ph: sd });
    b.p('cyl8', BLK, [0, 0.25, 0], [0.04, 0.5, 0.04], null, { parent: an, shadow: false });
    b.p('sphere', gold ? GOLD : AMB, [0, 0.52, 0], 0.12, null, { parent: an, glow: 1.6, shadow: false });
  }
  // buzzing wings
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.4, 0.95, -0.5], null, yaw);
    b.a(w, 'flap', { ax: 'z', amp: 0.3, sp: 22, ph: sd > 0 ? 0 : Math.PI });
    b.p('sphere', 0xe8fbff, [sd * 0.45, 0.05, -0.1], [0.9, 0.05, 0.45], [0, sd * 25, 0], { parent: w, opacity: 0.45, glow: 1.1, shadow: false });
  }
  // honey ammo drum
  const drum = b.g([0.82, 0.55, -0.25], null, yaw);
  b.p('cyl', WAX, [0, 0, 0], [0.5, 0.42, 0.5], [0, 0, 90], { parent: drum, gloss: true });
  ring(b, BLK, [0, 0, 0], 0.26, drum, { rot: [0, 0, 90], thin: true, th: 2.5 });
  const jelly = b.p('cyl', L >= 4 ? 0xffe066 : AMB2, [0.22, 0, 0], [0.3, 0.02, 0.3], [0, 0, 90], { parent: drum, glow: L >= 4 ? 2.2 : 0, shadow: false });
  if (L >= 4) b.a(jelly, 'pulse', { amp: 0.15, sp: 3 });
  // barrel clusters (spin with ctx.spin)
  const muzzles = [];
  const clusters = L >= 3 ? [-0.3, 0.3] : [0];
  const pitch = b.g([0, 0.55, 0.45], null, yaw);
  b.a(pitch, 'glance', { ax: 'x', amp: 0.08, sp: 0.4, idle: true });
  clusters.forEach((x) => {
    const c = b.g([x, 0, 0], null, pitch);
    b.a(c, 'recoil', { ax: 'z', amp: 0.06 });
    b.p('cyl', BLK, [0, 0, 0.1], [0.42, 0.3, 0.42], [90, 0, 0], { parent: c });
    const bar = b.g([0, 0, 0.3], null, c);
    b.a(bar, 'fireSpin', { ax: 'z', sp: 1 });
    around(6, (a) => b.p('cyl8', IRON, [Math.cos(a) * 0.13, Math.sin(a) * 0.13, 0.4], [0.07, 0.8, 0.07], [90, 0, 0], { parent: bar, shadow: false }));
    ring(b, gold ? GOLD : AMB, [0, 0, 0.78], 0.18, bar, { rot: [0, 0, 0], thin: true, th: 2.5 });
    ring(b, BLK, [0, 0, 0.3], 0.19, bar, { rot: [0, 0, 0], thin: true, th: 3 });
    muzzles.push(muzzleAt(c, [0, 0, 1.15]));
  });
  if (L >= 5) {
    const sw = b.g([0, y + 1.2, 0]);
    b.a(sw, 'spin', { sp: 2.2 });
    around(4, (a) => {
      const bee = b.g([Math.cos(a) * 1.4, Math.sin(a * 2) * 0.15, Math.sin(a) * 1.4], [0, -a * R2D, 0], sw);
      b.a(bee, 'bob', { amp: 0.12, sp: 6, ph: a });
      b.p('sphere', AMB, [0, 0, 0], [0.2, 0.16, 0.26], null, { parent: bee, gloss: true, shadow: false });
      b.p('box', BLK, [0, 0, 0], [0.21, 0.05, 0.06], null, { parent: bee, shadow: false });
      b.p('sphere', 0xe8fbff, [0, 0.1, 0], [0.26, 0.03, 0.12], null, { parent: bee, opacity: 0.6, shadow: false });
    });
  }
  if (raw >= 6) {
    const es = b.g([0, y + 0.7, 0]);
    b.a(es, 'spin', { sp: -1.3 });
    for (const sd of [-1, 1]) {
      const d = b.g([sd * 1.7, 0, 0], [0, sd > 0 ? 180 : 0, 0], es);
      b.a(d, 'bob', { amp: 0.1, sp: 4, ph: sd });
      b.p('sphere', BLK, [0, 0, 0], [0.34, 0.28, 0.42], null, { parent: d, gloss: true });
      for (let k = 0; k < 3; k++) b.p('box', AMB, [0, 0, -0.18 + k * 0.14], [0.36, 0.3, 0.05], null, { parent: d, shadow: false });
      b.p('cone', IRON, [0, 0, -0.32], [0.1, 0.26, 0.1], [-90, 0, 0], { parent: d, gloss: true });
      b.p('sphere', 0xff5a3a, [0, 0.05, 0.2], [0.14, 0.08, 0.06], null, { parent: d, glow: 2.4, shadow: false });
      const wg = b.g([0, 0.16, 0], null, d);
      b.a(wg, 'flap', { ax: 'z', amp: 0.35, sp: 24 });
      b.p('sphere', 0xe8fbff, [0, 0, 0], [0.7, 0.03, 0.22], null, { parent: wg, opacity: 0.5, glow: 1.1, shadow: false });
    }
  }
  if (gold) {
    const cr = b.g([0, 1.2, -0.1], null, yaw);
    b.a(cr, 'spin', { sp: 1 });
    ring(b, GOLD, [0, 0, 0], 0.32, cr, { thin: true, th: 3 });
    around(6, (a) => b.p('cone', GOLD, [Math.cos(a) * 0.32, 0.16, Math.sin(a) * 0.32], [0.1, 0.28, 0.1], null, { parent: cr, gloss: true, glow: 1.2 }));
    b.p('oct', 0xff5a8a, [0, 0.2, 0], 0.18, null, { parent: cr, glow: 2.4, shadow: false });
    goldTrim(b, y + 0.24, 0.96);
  }
  return { yaw, muzzles };
};

// ============================================================ SKYPIERCER SILO (offense turret)
T.silo = (b, L) => {
  const y = baseMech(b, 0xd8473a, 1.3, L);
  const CON = 0x9aa0a8, CON2 = 0x7a8088, RED = 0xd8473a, YEL = 0xffd24a, gold = L >= 6;
  b.p('cyl', CON, [0, y + 0.45, 0], [2.2, 0.9, 2.2]);
  around(14, (a, i) => b.p('box', i % 2 ? YEL : INK, [Math.cos(a) * 1.1, y + 0.75, Math.sin(a) * 1.1], [0.46, 0.16, 0.05], [0, -a * R2D + 90, 0], { shadow: false }));
  b.p('cyl', CON2, [0, y + 0.92, 0], [1.8, 0.06, 1.8], null, { shadow: false });
  b.p('cyl', 0x1a1d24, [0, y + 0.93, 0], [1.3, 0.04, 1.3], null, { shadow: false });
  // hinged blast doors that swing open on launch
  for (const sd of [-1, 1]) {
    const hinge = b.g([sd * 0.72, y + 0.95, 0], null);
    b.a(hinge, 'fireSwing', { ax: 'z', amp: sd * 1.4 });
    b.p('box', L >= 1 ? 0x6a7282 : CON2, [-sd * 0.36, 0.03, 0], [0.7, L >= 1 ? 0.12 : 0.08, 1.35], null, { parent: hinge });
    b.p('box', YEL, [-sd * 0.36, 0.1, 0], [0.62, 0.02, 0.1], null, { parent: hinge, shadow: false });
    if (L >= 1) around(4, (a) => b.p('sphere', GOLD, [-sd * 0.36 + Math.cos(a) * 0.25, 0.1, Math.sin(a) * 0.5], 0.05, null, { parent: hinge, shadow: false }));
  }
  // missile rack (rises on launch)
  const rack = b.g([0, y + 0.78, 0]);
  b.a(rack, 'recoil', { ax: 'y', amp: -0.35 });
  const nMis = Math.min(6, [2, 2, 3, 3, 4, 4, 6][L]);
  const muzzles = [];
  const missile = (parent, x, z, s, tip) => {
    const g = b.g([x, 0, z], null, parent);
    b.p('capsule', WHITE, [0, 0.45 * s, 0], [0.22 * s, 0.6 * s, 0.22 * s], null, { parent: g, gloss: true });
    b.p('cone', tip, [0, 0.95 * s, 0], [0.24 * s, 0.32 * s, 0.24 * s], null, { parent: g, gloss: true, glow: L >= 3 ? 1.1 : 0 });
    if (L >= 3) b.p('cyl', 0xffd24a, [0, 0.72 * s, 0], [0.25 * s, 0.05, 0.25 * s], null, { parent: g, glow: 2, shadow: false });
    around(3, (a) => b.p('wedge', RED, [Math.cos(a) * 0.12 * s, 0.12 * s, Math.sin(a) * 0.12 * s], [0.03, 0.22 * s, 0.16 * s], [0, -a * R2D, 0], { parent: g, shadow: false }));
    muzzles.push(muzzleAt(g, [0, 1.2 * s, 0]));
    return g;
  };
  around(nMis, (a) => missile(rack, Math.cos(a) * 0.45, Math.sin(a) * 0.45, 1.25, RED), Math.PI / 4);
  const ctrl = b.g([0.95, y + 0.9, 0.75], [0, 45, 0]);
  b.p('box', 0x6a7282, [0, 0.3, 0], [0.5, 0.6, 0.4], null, { parent: ctrl });
  b.p('box', 0x15191f, [0, 0.38, 0.21], [0.38, 0.24, 0.02], null, { parent: ctrl, shadow: false });
  for (let k = 0; k < 3; k++) lamp(b, ctrl, [-0.12 + k * 0.12, 0.38, 0.23], [0xff3a3a, 0x7dff9a, 0xffd24a][k], 0.6 + k * 0.4);
  for (let k = 0; k < 4; k++) b.p('box', 0xd8d0c0, [-1.12, y + 0.15 + k * 0.2, -0.3], [0.04, 0.03, 0.3], null, { shadow: false });
  for (const sz of [-1, 1]) b.p('box', 0xd8d0c0, [-1.12, y + 0.45, -0.3 + sz * 0.15], [0.03, 0.9, 0.03], null, { shadow: false });
  if (L >= 6) missile(rack, 0, 0, 1.6, GOLD);
  // radar mast
  if (L >= 2) {
    const mast = b.g([-1.0, y + 0.9, -0.6]);
    b.p('cyl8', IRON, [0, 0.45, 0], [0.07, 0.9, 0.07], null, { parent: mast });
    const dish = b.g([0, 0.95, 0], null, mast);
    b.a(dish, 'spin', { sp: 2 });
    b.p('hemi', WHITE, [0, 0, 0.12], [0.6, 0.25, 0.6], [-70, 0, 0], { parent: dish });
    lamp(b, dish, [0, 0.05, 0.35], 0xff3a3a, 0.8);
  }
  // side launch tubes
  if (L >= 4) for (const sd of [-1, 1]) {
    const tube = b.g([sd * 1.15, y + 0.55, 0.3], [-25, 0, sd * 15]);
    b.p('cyl', 0x5a6272, [0, 0.4, 0], [0.38, 0.9, 0.38], null, { parent: tube });
    b.p('cone', RED, [0, 0.92, 0], [0.22, 0.3, 0.22], null, { parent: tube, gloss: true });
    muzzles.push(muzzleAt(tube, [0, 1.1, 0]));
  }
  if (L >= 5) around(4, (a) => {
    const bc = b.g([Math.cos(a) * 1.05, y + 0.98, Math.sin(a) * 1.05]);
    b.p('cyl8', IRON_D, [0, 0.08, 0], [0.12, 0.16, 0.12], null, { parent: bc, shadow: false });
    const lt = b.g([0, 0.22, 0], null, bc);
    b.a(lt, 'spin', { sp: 6 });
    b.p('box', 0xff7a1a, [0.08, 0, 0], [0.14, 0.1, 0.06], null, { parent: lt, glow: 2.6, shadow: false });
  }, Math.PI / 4);
  lamp(b, b.root, [0.9, y + 0.95, 0.6], 0xff3a3a, 1.3);
  lamp(b, b.root, [-0.9, y + 0.95, 0.6], 0xffd24a, 1.7);
  if (gold) {
    goldTrim(b, y + 0.93, 1.1);
    const ex = b.p('ring', 0xffa040, [0, y + 0.95, 0], 1.3, null, { glow: 1.6, shadow: false });
    b.a(ex, 'pulse', { amp: 0.12, sp: 3 });
  }
  return { yaw: b.g(), muzzles, noAim: true };
};

// ============================================================ CINDER BELLOWS (offense turret)
T.bellows = (b, L) => {
  const y = baseMech(b, 0xff6a1a, 1.2, L);
  const BRICK = 0x8a3a2a, BRICK2 = 0x6a2a1e, FIRE = L >= 4 ? 0x6fb8ff : 0xff7a1a, FIRE2 = L >= 4 ? 0xcfe8ff : 0xffd24a, gold = L >= 6;
  const yaw = b.g([0, y, 0]);
  // brick furnace with iron frame
  b.p('box', BRICK, [0, 0.62, -0.2], [1.25, 1.15, 1.1], null, { parent: yaw, flat: true });
  for (let r = 0; r < 3; r++) b.p('box', BRICK2, [0, 0.3 + r * 0.32, 0.36], [1.27, 0.04, 0.02], null, { parent: yaw, shadow: false });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.p('box', IRON_D, [sx * 0.62, 0.62, -0.2 + sz * 0.55], [0.1, 1.2, 0.1], null, { parent: yaw });
  // glowing grate
  const grate = b.p('box', FIRE, [0, 0.42, 0.36], [0.6, 0.36, 0.03], null, { parent: yaw, glow: 2.4, shadow: false });
  b.a(grate, 'pulse', { amp: 0.08, sp: 6 });
  for (let i = 0; i < 4; i++) b.p('box', IRON_D, [-0.22 + i * 0.15, 0.42, 0.38], [0.04, 0.38, 0.03], null, { parent: yaw, shadow: false });
  // chimney
  b.p('cyl', IRON_D, [-0.35, 1.45, -0.45], [0.26, 0.6, 0.26], null, { parent: yaw });
  b.p('cyl', IRON, [-0.35, 1.78, -0.45], [0.36, 0.08, 0.36], null, { parent: yaw, shadow: false });
  puff(b, yaw, [-0.35, 2.0, -0.45], 0x5a5458, 2, 0.9);
  // pumping bellows on both sides
  const bs = L >= 1 ? 1.25 : 1;
  for (const sd of [-1, 1]) {
    const bl = b.g([sd * 0.85, 0.65, -0.2], null, yaw);
    b.a(bl, 'drum', { ax: 'z', amp: -sd * 0.12, sp: 3, ph: sd > 0 ? 0 : 1.5 });
    for (let k = 0; k < 3; k++) b.p('box', k % 2 ? 0x7a4a2a : 0xa8763f, [sd * 0.08 * k, 0, 0], [0.12, 0.6 * bs - k * 0.06, 0.75 * bs], null, { parent: bl, flat: true });
    b.p('box', WOOD_D, [sd * 0.28, 0, 0], [0.06, 0.7 * bs, 0.85 * bs], null, { parent: bl });
    b.p('cyl8', WOOD, [sd * 0.32, 0.45 * bs, 0], [0.05, 0.4, 0.05], null, { parent: bl, shadow: false });
  }
  // beast-head nozzles
  const muzzles = [];
  const head = (x, s) => {
    const nk = b.g([x, 0.75, 0.3], null, yaw);
    b.a(nk, 'glance', { ax: 'x', amp: 0.06, sp: 0.6, idle: true });
    b.p('cyl8', IRON, [0, 0, 0.35], [0.22 * s, 0.7, 0.22 * s], [90, 0, 0], { parent: nk });
    const hd = b.g([0, 0, 0.82], null, nk);
    b.p('dod', IRON_D, [0, 0.04, 0], [0.55 * s, 0.45 * s, 0.6 * s], null, { parent: hd, flat: true });
    b.p('box', IRON_D, [0, -0.14 * s, 0.16 * s], [0.4 * s, 0.1 * s, 0.4 * s], null, { parent: hd });
    for (const ex of [-1, 1]) b.p('box', FIRE2, [ex * 0.15 * s, 0.14 * s, 0.24 * s], [0.1 * s, 0.05 * s, 0.03], [0, 0, ex * 12], { parent: hd, glow: 2.6, shadow: false });
    for (const ex of [-1, 1]) b.p('cone', WHITE, [ex * 0.12 * s, -0.08 * s, 0.32 * s], [0.06 * s, 0.14 * s, 0.06 * s], [180, 0, 0], { parent: hd, shadow: false });
    const mouth = b.p('sphere', FIRE, [0, -0.04 * s, 0.32 * s], [0.24 * s, 0.14 * s, 0.1], null, { parent: hd, glow: 3, shadow: false });
    b.a(mouth, 'firePulse', { amp: 0.8 });
    if (L >= 3) b.p('frustum', IRON, [0, -0.02 * s, 0.42 * s], [0.42 * s, 0.2, 0.42 * s], [-90, 0, 0], { parent: hd, shadow: false });
    if (gold) for (const ex of [-1, 1]) b.p('cone', GOLD, [ex * 0.18 * s, 0.32 * s, -0.08 * s], [0.08 * s, 0.32 * s, 0.08 * s], [-40, 0, ex * 25], { parent: hd, gloss: true });
    muzzles.push(muzzleAt(hd, [0, -0.04 * s, 0.6 * s]));
  };
  if (L >= 5) { head(-0.32, 0.85); head(0.32, 0.85); } else head(0, 1);
  // pilot lights
  for (const sd of [-1, 1]) {
    const pl = b.p('cone', FIRE2, [sd * 0.45, 1.3, 0.2], [0.12, 0.26, 0.12], null, { parent: yaw, glow: 2.4, shadow: false });
    b.a(pl, 'pulse', { amp: 0.25, sp: 9, ph: sd });
  }
  if (L >= 2) {
    const hop = b.g([0, 1.32, -0.5], null, yaw);
    b.p('frustum4', IRON, [0, 0, 0], [0.75, 0.42, 0.6], [180, 0, 0], { parent: hop, flat: true });
    around(5, (a, i) => b.p('ico', 0x1a1612, [Math.cos(a) * 0.2, 0.2 + (i % 2) * 0.06, Math.sin(a) * 0.15], 0.18, null, { parent: hop, flat: true, shadow: false }));
  }
  if (gold) {
    const core = b.p('sphere', 0xffe066, [0, 0.62, -0.2], 0.32, null, { parent: yaw, glow: 3 });
    b.a(core, 'pulse', { amp: 0.2, sp: 4 });
    goldTrim(b, y + 0.05, 0.9);
  }
  return { yaw, muzzles };
};

// ============================================================ BUZZSAW THRESHER (offense turret)
T.thresher = (b, L, raw = L) => {
  const y = baseMech(b, 0x8fbf3a, 1.2, L);
  const GRN = 0x5a9a3a, GRN2 = 0x467a2c, YEL = 0xffd24a, SAW = L >= 6 ? GOLD : L >= 3 ? 0x6a7488 : 0xa8b0c0;
  const yaw = b.g([0, y, 0]);
  // harvester chassis
  b.p('box', GRN, [0, 0.55, -0.15], [1.3, 0.62, 1.4], null, { parent: yaw, gloss: true });
  b.p('box', YEL, [0, 0.88, -0.15], [1.32, 0.06, 1.42], null, { parent: yaw, shadow: false });
  b.p('box', GRN2, [0, 1.05, -0.45], [0.9, 0.35, 0.6], null, { parent: yaw });
  // big rear wheels and small front wheels (roll slowly)
  for (const sd of [-1, 1]) {
    const w = b.g([sd * 0.72, 0.45, -0.45], null, yaw);
    b.a(w, 'spin', { ax: 'x', sp: 0.8 });
    b.p('cyl', IRON_D, [0, 0, 0], [0.85, 0.22, 0.85], [0, 0, 90], { parent: w });
    b.p('cyl', YEL, [sd * 0.02, 0, 0], [0.45, 0.24, 0.45], [0, 0, 90], { parent: w });
    around(8, (a) => b.p('box', IRON_D, [0, Math.cos(a) * 0.42, Math.sin(a) * 0.42], [0.24, 0.08, 0.1], [-a * R2D, 0, 0], { parent: w, shadow: false }));
    const fw = b.g([sd * 0.66, 0.28, 0.45], null, yaw);
    b.a(fw, 'spin', { ax: 'x', sp: 1.4 });
    b.p('cyl', IRON_D, [0, 0, 0], [0.48, 0.16, 0.48], [0, 0, 90], { parent: fw });
  }
  // front feed reel
  const reel = b.g([0, 0.55, 0.72], null, yaw);
  b.a(reel, 'spin', { ax: 'x', sp: 3 });
  b.p('cyl8', IRON, [0, 0, 0], [0.08, 1.2, 0.08], [0, 0, 90], { parent: reel });
  around(5, (a) => b.p('box', YEL, [0, Math.cos(a) * 0.22, Math.sin(a) * 0.22], [1.15, 0.05, 0.08], [-a * R2D, 0, 0], { parent: reel, shadow: false }));
  // exhaust
  b.p('cyl', IRON_D, [0.45, 1.35, -0.7], [0.14, 0.6, 0.14], null, { parent: yaw });
  puff(b, yaw, [0.45, 1.75, -0.7], 0x6b6f78, 2, 0.8);
  // saw launchers
  const muzzles = [];
  const launcher = (x) => {
    const g = b.g([x, 1.15, 0.05], null, yaw);
    b.a(g, 'glance', { ax: 'x', amp: 0.06, sp: 0.5, idle: true });
    b.p('box', IRON, [0, -0.08, 0], [0.32, 0.18, 0.7], null, { parent: g });
    // upright buzzsaws spinning like wheels on a forward axle
    const ns = L >= 2 ? 3 : 2;
    b.p('cyl8', IRON_D, [0, 0.35, 0.1], [0.1, 0.16 * ns + 0.2, 0.1], [0, 0, 90], { parent: g });
    for (let k = 0; k < ns; k++) {
      const saw = b.g([(k - (ns - 1) / 2) * 0.16, 0.35, 0.1], [0, 90, 0], g);
      b.a(saw, 'spin', { ax: 'z', sp: 12 + k });
      const ss = 0.85 + (L >= 1 ? 0.12 : 0);
      b.p('gear', SAW, [0, 0, 0], [ss, ss, 0.3], null, { parent: saw, gloss: true, glow: L >= 6 ? 1.15 : 0 });
      b.p('cyl', 0x2a2e36, [0, 0, 0], [0.22, 0.08, 0.22], [90, 0, 0], { parent: saw, shadow: false });
      if (L >= 1) around(10, (a) => b.p('cone', 0xd8473a, [Math.cos(a) * 0.5 * ss, Math.sin(a) * 0.5 * ss, 0], [0.06, 0.13, 0.04], [0, 0, a * R2D - 90], { parent: saw, shadow: false }));
      if (L >= 3) ring(b, 0x9ff6ff, [0, 0, 0.03], 0.3 * ss, saw, { rot: [0, 0, 0], thin: true, th: 2, glow: 1.8 });
    }
    muzzles.push(muzzleAt(g, [0, 0.35, 0.6]));
  };
  if (L >= 4) { launcher(-0.38); launcher(0.38); } else launcher(0);
  for (const sd of [-1, 1]) b.p('sphere', 0xfff3b0, [sd * 0.45, 0.62, 0.56], [0.16, 0.16, 0.08], null, { parent: yaw, glow: 2.4, shadow: false });
  b.p('box', IRON_D, [0, 0.45, 0.56], [0.6, 0.3, 0.03], null, { parent: yaw, shadow: false });
  for (let k = 0; k < 4; k++) b.p('box', 0x7a8394, [0, 0.36 + k * 0.06, 0.58], [0.56, 0.02, 0.02], null, { parent: yaw, shadow: false });
  if (L >= 5) {
    const rp = b.g([0, 0.6, -0.15], null, yaw);
    b.a(rp, 'spin', { sp: 1.6 });
    around(3, (a) => {
      const sc = b.g([Math.cos(a) * 1.15, 0, Math.sin(a) * 1.15], [0, -a * R2D, 0], rp);
      b.p('blade', SAW, [0, 0, 0], [0.5, 0.95, 1.4], [0, 0, 90], { parent: sc, gloss: true });
    });
  }
  if (raw >= 6) {
    const cg = b.g([0, y + 0.25, 0]);
    b.a(cg, 'spin', { sp: 2.6 });
    ring(b, IRON_D, [0, 0, 0], 1.45, cg, { thin: true, th: 2.5 });
    around(8, (a) => {
      const ms = b.g([Math.cos(a) * 1.45, 0.02, Math.sin(a) * 1.45], [0, -a * R2D, 0], cg);
      const sp2 = b.g([0, 0, 0], [0, 90, 0], ms);
      b.a(sp2, 'spin', { ax: 'z', sp: 14 });
      b.p('gear', 0xc8d0e0, [0, 0, 0], [0.38, 0.38, 0.2], null, { parent: sp2, gloss: true, shadow: false });
    }, 0.2);
  }
  if (L >= 6) goldTrim(b, y + 0.05, 0.95);
  lamp(b, yaw, [0, 1.25, -0.75], 0xffb347, 1.1);
  return { yaw, muzzles };
};

// ============================================================ NOVA CANNON (offense turret)
T.nova = (b, L) => {
  const y = baseMech(b, 0xb98cff, 1.3, L);
  const CER = 0xf1eef8, VIO = 0x8a5ad8, VIO2 = 0xb98cff, SUN = L >= 3 ? 0xfff0c0 : 0xe8c8ff, gold = L >= 5;
  b.p('cyl', CER, [0, y + 0.15, 0], [1.9, 0.3, 1.9], null, { gloss: true });
  around(6, (a) => b.p('box', VIO2, [Math.cos(a) * 0.9, y + 0.16, Math.sin(a) * 0.9], [0.3, 0.06, 0.08], [0, -a * R2D + 90, 0], { glow: 1.8, shadow: false }));
  const yaw = b.g([0, y + 0.3, 0]);
  b.p('cyl', CER, [0, 0.35, 0], [1.1, 0.7, 1.1], null, { parent: yaw, gloss: true });
  b.p('cyl', VIO, [0, 0.72, 0], [1.15, 0.06, 1.15], null, { parent: yaw, shadow: false });
  const pitch = b.g([0, 1.15, 0], null, yaw);
  b.a(pitch, 'glance', { ax: 'x', amp: 0.08, sp: 0.35, idle: true });
  const gun = b.g([0, 0, 0], null, pitch);
  b.a(gun, 'recoil', { ax: 'z', amp: 0.35 });
  // charge chamber with the growing sun
  const cs = L >= 3 ? 1.2 : 1;
  b.p('sphere', 0xdff0ff, [0, 0, -0.35], 0.95 * cs, null, { parent: gun, opacity: 0.35, gloss: true });
  const sun = b.p('sphere', SUN, [0, 0, -0.35], 0.62 * cs, null, { parent: gun, glow: 3.2, shadow: false });
  b.a(sun, 'charge', { prop: 'scale', amp: 0.85 });
  const corona = b.p('ico1', 0xffffff, [0, 0, -0.35], 0.3 * cs, null, { parent: gun, glow: 3.4, shadow: false });
  b.a(corona, 'pulse', { amp: 0.25, sp: 8 });
  // capacitor rings spin faster as the charge builds
  const nr = L >= 2 ? 3 : 2;
  for (let k = 0; k < nr; k++) {
    // tilted gimbal, then a tumble around an in-plane axis so the spin actually reads
    const rg = b.g([0, 0, -0.35], [k * 60, k * 40, 0], gun);
    const sg = b.g([0, 0, 0], null, rg);
    b.a(sg, 'charge', { ax: k % 2 ? 'x' : 'y', sp: k % 2 ? -3.2 : 3.8 });
    const rr = 0.62 * cs + k * 0.08;
    ring(b, k === 2 ? GOLD : VIO2, [0, 0, 0], rr, sg, { rot: [0, 0, 0], thin: true, th: 2.2, glow: 2 });
    for (const sd of [-1, 1]) b.p('sphere', 0xffffff, [sd * rr, 0, 0], 0.07, null, { parent: sg, glow: 3, shadow: false });
  }
  // barrel
  b.p('cyl', CER, [0, 0, 0.6], [0.42, 1.3, 0.42], [90, 0, 0], { parent: gun, gloss: true });
  for (let k = 0; k < 4; k++) b.p('cyl', VIO, [0, 0, 0.2 + k * 0.28], [0.48, 0.06, 0.48], [90, 0, 0], { parent: gun, glow: k === 3 ? 1.8 : 0, shadow: false });
  for (const sd of [-1, 1]) b.p('wedge', CER, [sd * 0.3, 0, 0.25], [0.04, 0.35, 0.6], [0, 0, sd * 90], { parent: gun });
  if (L >= 1) {
    b.p('cyl', 0xbfe8ff, [0, 0, 1.28], [0.5, 0.04, 0.5], [90, 0, 0], { parent: gun, glow: 1.6, opacity: 0.7, shadow: false });
    ring(b, GOLD, [0, 0, 1.28], 0.26, gun, { rot: [0, 0, 0], thin: true, th: 3 });
  }
  if (L >= 4) for (let k = 0; k < 3; k++) {
    const g2 = b.p('sphere', 0x1a0e2a, [0, 0, 0.5], 0.2, null, { parent: gun, gloss: true });
    b.a(g2, 'orbit', { r: 0.55, sp: 2.2, ph: k * 2.1, amp: 0.15 });
  }
  if (gold) {
    for (const sd of [-1, 1]) {
      const sail = b.g([sd * 0.6, 0.2, -0.35], [0, 0, sd * -20], gun);
      b.a(sail, 'flap', { ax: 'z', amp: 0.08, sp: 1.4, ph: sd });
      b.p('box', 0x2a3a8a, [sd * 0.45, 0, 0], [0.8, 0.04, 0.6], null, { parent: sail, gloss: true });
      for (let i = 0; i < 3; i++) b.p('box', GOLD, [sd * (0.15 + i * 0.3), 0.03, 0], [0.03, 0.02, 0.6], null, { parent: sail, shadow: false });
    }
    goldTrim(b, y + 0.3, 0.95);
  }
  return { yaw, muzzles: [muzzleAt(gun, [0, 0, 1.35])] };
};

// ============================================================ SOLAR MIRROR ARRAY (offense turret)
T.mirror = (b, L) => {
  const y = baseMech(b, 0xffd24a, 1.3, L);
  const MIR = 0xfff0c0, MIR2 = 0xe8d090, FRAME = 0x6a5a3a, gold = L >= 6;
  // tripod
  around(3, (a) => b.p('cyl8', FRAME, [Math.cos(a) * 0.45, y + 0.6, Math.sin(a) * 0.45], [0.1, 1.3, 0.1], [Math.sin(a) * 20, 0, -Math.cos(a) * 20]), 0.5);
  b.p('sphere', IRON, [0, y + 1.25, 0], 0.4, null, { gloss: true });
  const yaw = b.g([0, y + 1.35, 0]);
  const dish = b.g([0, 0.2, 0], [-28, 0, 0], yaw);
  b.a(dish, 'glance', { ax: 'x', amp: 0.08, sp: 0.4, idle: true });
  // concave mirror tiles
  const tile = (x, yy, z, rx, ry) => b.p('hex', L >= 1 ? MIR : MIR2, [x, yy, z], [0.36, 0.04, 0.36], [90 + rx, ry, 0], { parent: dish, gloss: true, glow: L >= 1 ? 1.05 : 0 });
  tile(0, 0, 0, 0, 0);
  around(6, (a) => tile(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0.05, -Math.sin(a) * 14, Math.cos(a) * 14));
  if (L >= 2) around(12, (a) => tile(Math.cos(a) * 0.7, Math.sin(a) * 0.7, 0.16, -Math.sin(a) * 26, Math.cos(a) * 26), 0.26);
  b.p('cyl', FRAME, [0, 0, -0.1], [L >= 2 ? 1.6 : 1.0, 0.06, L >= 2 ? 1.6 : 1.0], [90, 0, 0], { parent: dish });
  // collector arm + lens
  for (const sd of [-1, 1]) b.p('cyl8', FRAME, [sd * 0.25, 0, 0.5], [0.04, 1.05, 0.04], [90, 0, sd * -14], { parent: dish, shadow: false });
  const col = b.g([0, 0, 1.0], null, dish);
  const lens = b.p('sphere', 0xffd24a, [0, 0, 0], L >= 4 ? 0.34 : 0.26, null, { parent: col, glow: 3 });
  b.a(lens, 'pulse', { amp: 0.15, sp: 5 });
  ring(b, FRAME, [0, 0, 0], 0.2, col, { rot: [0, 0, 0], thin: true, th: 3 });
  if (L >= 3) {
    const pr = b.p('oct', 0xffe8ff, [0, 0, 0.2], [0.18, 0.3, 0.18], [90, 0, 0], { parent: col, glow: 2.2, shadow: false });
    b.a(pr, 'spin', { ax: 'y', sp: 3 });
  }
  if (L >= 4) ring(b, 0xff8a3a, [0, 0, 0], 0.32, col, { rot: [0, 0, 0], thin: true, th: 2, glow: 2 });
  // sun-tracker petals that open and close
  const np = L >= 2 ? 8 : 6;
  around(np, (a) => {
    const pt = b.g([Math.cos(a) * (L >= 2 ? 0.85 : 0.55), Math.sin(a) * (L >= 2 ? 0.85 : 0.55), -0.05], [0, 0, a * R2D - 90], dish);
    b.a(pt, 'swing', { ax: 'x', amp: 0.15, sp: 0.8, ph: a });
    b.p('leaf', gold ? GOLD : 0xc8a040, [0, 0.22, 0], [0.24, 0.42, 1.2], null, { parent: pt, gloss: true });
  });
  if (L >= 5) {
    const halo = b.g([0, 0, -0.25], null, dish);
    b.a(halo, 'spin', { ax: 'z', sp: 0.6 });
    around(12, (a, i) => b.p('cone', i % 2 ? 0xffe066 : 0xffb347, [Math.cos(a) * 1.05, Math.sin(a) * 1.05, 0], [0.07, 0.3, 0.04], [0, 0, a * R2D - 90], { parent: halo, glow: 1.8, shadow: false }));
  }
  if (gold) {
    for (let i = 0; i < 3; i++) {
      const sat = b.p('hex', MIR, [0, y + 1.6, 0], [0.3, 0.04, 0.3], [90, 0, 0], { gloss: true, glow: 1.1 });
      b.a(sat, 'orbit', { r: 1.5, sp: 0.9, ph: i * 2.1, amp: 0.3 });
    }
    goldTrim(b, y + 0.05, 1.0);
  }
  return { yaw, muzzles: [muzzleAt(col, [0, 0, 0.1])] };
};

// ============================================================ HARPOON BALLISTA (defense turret)
T.ballista = (b, L) => {
  const y = baseWood(b, 0x3a6a9a, 1.3, L);
  const OAK = 0x8a5a34, OAK2 = 0x6e4628, BRASS = 0xd9a441, ROPE = 0xd8c49a, gold = L >= 6;
  b.p('cyl', OAK2, [0, y + 0.15, 0], [1.4, 0.3, 1.4]);
  const yaw = b.g([0, y + 0.3, 0]);
  // stock & frame
  b.p('box', OAK, [0, 0.55, 0.1], [0.32, 0.22, 2.0], null, { parent: yaw });
  for (const sd of [-1, 1]) b.p('box', OAK2, [sd * 0.3, 0.3, -0.1], [0.12, 0.6, 0.9], null, { parent: yaw });
  b.p('cyl8', IRON_D, [0, 0.42, -0.1], [0.08, 0.75, 0.08], [0, 0, 90], { parent: yaw, shadow: false });
  // bow arms flex on each shot
  const muzzles = [];
  const prod = b.g([0, 0.62, 0.85], null, yaw);
  for (const sd of [-1, 1]) {
    const armG = b.g([sd * 0.12, 0, 0], null, prod);
    b.a(armG, 'fireSwing', { ax: 'y', amp: sd * 0.35 });
    b.p('box', L >= 3 ? 0x8a93a4 : OAK2, [sd * 0.55, 0, -0.12], [1.1, 0.12, 0.1], [0, sd * 14, 0], { parent: armG, gloss: L >= 3 });
    b.p('sphere', BRASS, [sd * 1.08, 0, -0.26], 0.1, null, { parent: armG, shadow: false });
  }
  b.p('cyl8', ROPE, [0, 0, -0.35], [0.025, 2.1, 0.025], [0, 0, 90], { parent: prod, shadow: false });
  // loaded harpoon
  const hp = b.g([0, 0.72, 0.2], null, yaw);
  b.a(hp, 'recoil', { ax: 'z', amp: -0.6 });
  const hs = gold ? 1.3 : 1;
  b.p('cyl8', OAK2, [0, 0, 0.5], [0.07 * hs, 1.6, 0.07 * hs], [90, 0, 0], { parent: hp });
  b.p('cone', gold ? GOLD : 0xb8c2d4, [0, 0, 1.45], [0.2 * hs, 0.45 * hs, 0.2 * hs], [90, 0, 0], { parent: hp, gloss: true, glow: gold ? 1.2 : 0 });
  if (L >= 1) for (const sd of [-1, 1]) b.p('cone', 0xb8c2d4, [sd * 0.1, 0, 1.25], [0.05, 0.2, 0.05], [-60, 0, sd * 30], { parent: hp, shadow: false });
  if (gold) for (let k = 0; k < 3; k++) b.p('box', 0x6ff0ff, [0, 0.05, 0.3 + k * 0.3], [0.03, 0.02, 0.12], null, { parent: hp, glow: 2.4, shadow: false });
  muzzles.push(muzzleAt(yaw, [0, 0.72, 1.7]));
  // winch and rope coil
  const winch = b.g([0.42, 0.45, -0.6], null, yaw);
  b.a(winch, 'spin', { ax: 'x', sp: L >= 2 ? 1.6 : 0.6 });
  b.p('gear', L >= 2 ? BRASS : IRON, [0, 0, 0], [L >= 2 ? 0.65 : 0.45, L >= 2 ? 0.65 : 0.45, 0.6], [0, 90, 0], { parent: winch, gloss: true });
  b.p('box', OAK2, [0.08, 0.22, 0], [0.05, 0.4, 0.05], null, { parent: winch, shadow: false });
  for (let k = 0; k < 4; k++) b.p('torus', L >= 3 ? 0xb8c2d4 : ROPE, [-0.45, 0.18 + k * 0.07, -0.65], [0.38, 0.38, 0.6], [90, 0, 0], { parent: yaw, gloss: L >= 3, shadow: false });
  if (L >= 4) {
    const sc = b.g([-0.15, 0.85, -0.2], null, yaw);
    b.p('cyl', BRASS, [0, 0, 0.2], [0.12, 0.6, 0.12], [90, 0, 0], { parent: sc, gloss: true });
    b.p('cyl', 0x9ff6ff, [0, 0, 0.51], [0.1, 0.02, 0.1], [90, 0, 0], { parent: sc, glow: 2.4, shadow: false });
    const lt = b.g([0.35, 0.95, -0.6], null, yaw);
    b.a(lt, 'swing', { ax: 'z', amp: 0.2, sp: 2 });
    b.p('box', IRON_D, [0, -0.1, 0], [0.18, 0.22, 0.18], null, { parent: lt });
    b.p('sphere', 0xffcf7a, [0, -0.1, 0], 0.13, null, { parent: lt, glow: 2.4, shadow: false });
  }
  if (L >= 5) {
    for (const sd of [-1, 1]) b.p('cone', 0xf4ead2, [sd * 0.4, 0.3, 0.75], [0.12, 0.8, 0.12], [70, 0, sd * 20], { parent: yaw, gloss: true });
    const fl = b.g([-0.4, 0.6, -0.85], null, yaw);
    b.p('cyl8', OAK2, [0, 0.55, 0], [0.04, 1.1, 0.04], null, { parent: fl });
    const fg = b.g([0, 0.95, 0], null, fl);
    b.a(fg, 'swing', { ax: 'y', amp: 0.4, sp: 3 });
    b.p('box', 0x3a6a9a, [0, 0, -0.25], [0.02, 0.3, 0.5], null, { parent: fg });
  }
  if (gold) goldTrim(b, y + 0.3, 0.72);
  return { yaw, muzzles };
};

// ============================================================ CRYO BATTERY (defense turret)
T.cryo = (b, L) => {
  const y = baseMech(b, 0x7fd6ff, 1.2, L);
  const WHT = 0xe8f2f8, TEAL = 0x3a8a9a, ICE = 0x9fe8ff, FROST = 0xf4fbff, gold = L >= 6;
  const yaw = b.g([0, y, 0]);
  b.p('box', WHT, [0, 0.45, -0.1], [1.4, 0.8, 1.2], null, { parent: yaw, gloss: true });
  b.p('box', TEAL, [0, 0.86, -0.1], [1.42, 0.06, 1.22], null, { parent: yaw, shadow: false });
  b.p('ico1', FROST, [0.2, 0.92, -0.3], [0.9, 0.18, 0.7], null, { parent: yaw, soft: true });
  // tall coolant tanks
  for (const sd of [-1, 1]) {
    const tk = b.g([sd * 0.48, 0.9, -0.45], null, yaw);
    b.p('cyl', ICE, [0, 0.55, 0], [0.42, 1.1, 0.42], null, { parent: tk, gloss: true, opacity: 0.85 });
    b.p('hemi', FROST, [0, 1.1, 0], [0.44, 0.25, 0.44], null, { parent: tk, soft: true });
    if (L >= 1) for (let k = 0; k < 3; k++) ring(b, TEAL, [0, 0.2 + k * 0.35, 0], 0.22, tk, { thin: true, th: 3 });
    if (L >= 4) {
      const cc = b.p('cyl', 0x5ff0ff, [0, 0.55, 0], [0.22, 0.9, 0.22], null, { parent: tk, glow: 2.4, shadow: false });
      b.a(cc, 'pulse', { amp: 0.08, sp: 3, ph: sd });
    }
  }
  // gauge + compressor fan
  const gg = b.g([0.72, 0.5, 0.2], [0, 90, 0], yaw);
  b.p('cyl', WHITE, [0, 0, 0], [0.28, 0.04, 0.28], [90, 0, 0], { parent: gg, shadow: false });
  const nd = b.g([0, 0, 0.03], null, gg);
  b.a(nd, 'swing', { ax: 'z', amp: 0.7, sp: 1.6 });
  b.p('box', 0x2a6aff, [0, 0.05, 0], [0.02, 0.11, 0.01], null, { parent: nd, shadow: false });
  const fan = b.g([0, 0.45, -0.72], null, yaw);
  b.p('cyl', TEAL, [0, 0, 0], [0.6, 0.08, 0.6], [90, 0, 0], { parent: fan });
  const bl = b.g([0, 0, -0.06], null, fan);
  b.a(bl, 'spin', { ax: 'z', sp: 8 });
  around(4, (a) => b.p('box', WHT, [Math.cos(a) * 0.14, Math.sin(a) * 0.14, 0], [0.24, 0.08, 0.02], [0, 0, a * R2D], { parent: bl, shadow: false }));
  if (L >= 2) for (const sd of [-1, 1]) {
    b.p('torus', 0x8a93a4, [sd * 0.75, 0.45, -0.3], [0.5, 0.5, 1.2], [0, 90, 0], { parent: yaw, gloss: true, shadow: false });
    const pis = b.p('cyl', STEEL, [sd * 0.78, 0.9, 0.1], [0.12, 0.35, 0.12], null, { parent: yaw, gloss: true });
    b.a(pis, 'bob', { amp: 0.08, sp: 4, ph: sd });
  }
  // canister launchers
  const muzzles = [];
  const launcher = (x) => {
    const g = b.g([x, 1.0, 0.35], [-35, 0, 0], yaw);
    b.a(g, 'recoil', { ax: 'z', amp: 0.18 });
    b.p('cyl', TEAL, [0, 0, 0.3], [0.38, 0.75, 0.38], [90, 0, 0], { parent: g });
    ring(b, ICE, [0, 0, 0.68], 0.2, g, { rot: [0, 0, 0], thin: true, th: 3, glow: 1.8 });
    b.p('cyl', FROST, [0, 0, 0.7], [0.3, 0.04, 0.3], [90, 0, 0], { parent: g, soft: true, shadow: false });
    muzzles.push(muzzleAt(g, [0, 0, 0.8]));
  };
  if (L >= 3) { launcher(-0.28); launcher(0.28); } else launcher(0);
  puff(b, yaw, [0, 1.35, -0.1], 0xe8fbff, 2, 0.8);
  if (L >= 5) {
    const fog = b.p('ring', 0xe8fbff, [0, 0.1, 0], 3.2, null, { parent: yaw, glow: 1.15, opacity: 0.6, shadow: false });
    b.a(fog, 'pulse', { amp: 0.06, sp: 1.5 });
  }
  if (gold) {
    const cr = b.g([0, 1.7, -0.3], null, yaw);
    b.a(cr, 'spin', { sp: -0.8 });
    around(6, (a) => b.p('oct', 0xe8fbff, [Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35], [0.12, 0.42, 0.12], null, { parent: cr, glow: 2, shadow: false }));
    for (let i = 0; i < 4; i++) {
      const f = b.p('flake', 0xe8fbff, [0, y + 1.2, 0], 0.28, null, { glow: 1.5, shadow: false });
      b.a(f, 'orbit', { r: 1.3, sp: 1.2, ph: i * 1.57, amp: 0.3 });
    }
    goldTrim(b, y + 0.05, 0.92);
  }
  return { yaw, muzzles };
};

// ============================================================ THUNDER GONG (defense turret)
T.gong = (b, L) => {
  const y = baseMech(b, 0xd8a040, 1.3, L);
  const LAC = 0xc8463a, LAC2 = 0x9a2a22, BRONZE = 0xd9a441, BRONZE2 = 0xb8862e, gold = L >= 6;
  // lacquered gate frame
  for (const sd of [-1, 1]) {
    b.p('box', LAC, [sd * 0.95, y + 1.2, 0], [0.24, 2.4, 0.24]);
    b.p('box', GOLD, [sd * 0.95, y + 0.12, 0], [0.34, 0.12, 0.34], null, { gloss: true, shadow: false });
  }
  b.p('box', LAC2, [0, y + 2.45, 0], [2.5, 0.2, 0.3]);
  b.p('box', LAC, [0, y + 2.25, 0], [2.1, 0.12, 0.24]);
  for (const sd of [-1, 1]) b.p('cone', LAC2, [sd * 1.3, y + 2.5, 0], [0.12, 0.3, 0.3], [0, 0, sd * -70], { shadow: false });
  // hanging gong(s)
  const muzzles = [];
  const gong = (x, yy, s, col) => {
    const hang = b.g([x, y + yy, 0], null);
    b.a(hang, 'fireSwing', { ax: 'x', amp: 0.4 });
    b.a(hang, 'swing', { ax: 'z', amp: 0.03, sp: 1.2 });
    for (const sd of [-1, 1]) b.p('cyl8', 0x3a2a1a, [sd * 0.35 * s, 0.32 * s, 0], [0.025, 0.65 * s, 0.025], [0, 0, sd * 18], { parent: hang, shadow: false });
    const disc = b.g([0, -0.25 * s, 0], null, hang);
    b.a(disc, 'firePulse', { amp: 0.08 });
    b.p('cyl', col, [0, 0, 0], [1.4 * s, 0.08, 1.4 * s], [90, 0, 0], { parent: disc, gloss: true });
    ring(b, L >= 1 ? GOLD : BRONZE2, [0, 0, 0.04], 0.7 * s, disc, { rot: [0, 0, 0], thin: true, th: 3 });
    for (let k = 1; k <= 2; k++) ring(b, BRONZE2, [0, 0, 0.05], 0.22 * k * s, disc, { rot: [0, 0, 0], thin: true, th: 2 });
    b.p('sphere', BRONZE2, [0, 0, 0.05], [0.28 * s, 0.28 * s, 0.1], null, { parent: disc, gloss: true });
    if (L >= 4) {
      const rr = ring(b, 0xffe066, [0, 0, 0.1], 0.85 * s, disc, { rot: [0, 0, 0], thin: true, th: 2, glow: 2 });
      b.a(rr, 'firePulse', { amp: 0.6 });
    }
    muzzles.push(muzzleAt(disc, [0, 0, 0]));
  };
  gong(0, 1.4, 1, BRONZE);
  if (L >= 3) gong(0, 0.55, 0.55, 0xe8c060);
  // steam piston striker
  const pis = b.g([0, y + 1.15, -0.85]);
  b.p('cyl', IRON_D, [0, 0, -0.2], [0.42, 0.55, 0.42], [90, 0, 0], { parent: pis });
  b.p('box', IRON, [0, -0.35, -0.2], [0.5, 0.3, 0.6], null, { parent: pis });
  const rod = b.g([0, 0, 0], null, pis);
  b.a(rod, 'recoil', { ax: 'z', amp: -0.45 });
  b.p('cyl8', STEEL, [0, 0, 0.25], [0.1, 0.7, 0.1], [90, 0, 0], { parent: rod, gloss: true });
  b.p('sphere', 0x8a5a34, [0, 0, 0.62], [0.34, 0.34, 0.24], null, { parent: rod });
  puff(b, pis, [0, 0.3, -0.35], 0xe8e8f0, 2, L >= 2 ? 1 : 0.7);
  if (L >= 2) {
    b.p('cyl', 0x6a7282, [0.55, y + 0.5, -0.85], [0.5, 0.9, 0.5], null, { gloss: true });
    b.p('torus', 0x8a93a4, [0.3, y + 0.85, -0.85], [0.5, 0.5, 1.2], [0, 0, 90], { gloss: true, shadow: false });
  }
  if (L >= 5) for (const sd of [-1, 1]) {
    const dr = b.g([sd * 0.55, y + 0.3, 0.55], [20, 0, 0]);
    b.p('cyl', LAC, [0, 0, 0], [0.55, 0.4, 0.55], null, { parent: dr });
    const sk = b.p('cyl', 0xf4ead2, [0, 0.21, 0], [0.5, 0.03, 0.5], null, { parent: dr, shadow: false });
    b.a(sk, 'firePulse', { amp: 0.2 });
    ring(b, GOLD, [0, 0.18, 0], 0.27, dr, { thin: true, th: 3 });
  }
  if (gold) {
    const bell = b.g([0, y + 2.95, 0]);
    b.a(bell, 'swing', { ax: 'z', amp: 0.12, sp: 1.6 });
    b.p('bell', GOLD, [0, 0, 0], [0.6, 0.7, 0.6], null, { parent: bell, gloss: true, side: 2 });
    b.p('sphere', GOLD, [0, -0.1, 0], 0.12, null, { parent: bell, shadow: false });
    const gl = b.g([0, y + 1.4, 0.1]);
    b.a(gl, 'spin', { ax: 'z', sp: 0.5 });
    around(8, (a) => b.p('box', 0xffe066, [Math.cos(a) * 1.0, Math.sin(a) * 1.0, 0], [0.05, 0.18, 0.02], [0, 0, a * R2D], { parent: gl, glow: 2, shadow: false }));
    goldTrim(b, y + 0.05, 1.0);
  }
  return { yaw: b.g(), muzzles, noAim: true };
};

// ============================================================ TAR PITCHER (defense turret)
T.tarpit = (b, L) => {
  const y = baseWood(b, 0x3a2e22, 1.2, L);
  const OAK = 0x8a5a34, OAK2 = 0x6e4628, TAR = 0x1a1410, IRON2 = 0x3a3a42, hot = L >= 5;
  const yaw = b.g([0, y, 0]);
  // catapult frame on wheels
  for (const sd of [-1, 1]) {
    b.p('box', OAK, [sd * 0.4, 0.3, 0], [0.14, 0.18, 1.5], null, { parent: yaw });
    b.p('box', OAK2, [sd * 0.4, 0.75, -0.1], [0.12, 0.9, 0.12], [-10, 0, 0], { parent: yaw });
    const w = b.g([sd * 0.52, 0.28, sd > 0 ? 0.5 : 0.5], null, yaw);
    b.p('cyl', OAK2, [0, 0, 0], [0.5, 0.1, 0.5], [0, 0, 90], { parent: w });
    const w2 = b.g([sd * 0.52, 0.28, -0.5], null, yaw);
    b.p('cyl', OAK2, [0, 0, 0], [0.5, 0.1, 0.5], [0, 0, 90], { parent: w2 });
  }
  b.p('cyl8', IRON2, [0, 1.15, -0.15], [0.08, 0.95, 0.08], [0, 0, 90], { parent: yaw });
  // throwing arm(s) with tar buckets
  const muzzles = [];
  const arm = (x, ph) => {
    const pv = b.g([x, 1.15, -0.15], [55, 0, 0], yaw);
    b.a(pv, 'fireSwing', { ax: 'x', amp: -1.5 });
    b.a(pv, 'swing', { ax: 'z', amp: 0.02, sp: 1.2, ph });
    b.p('box', OAK, [0, 0, 0.55], [0.12, 0.12, 1.3], null, { parent: pv });
    const bk = b.g([0, 0.12, 1.2], null, pv);
    const bs = L >= 1 ? 1.25 : 1;
    b.p('hemi', IRON2, [0, -0.05, 0], [0.5 * bs, 0.35 * bs, 0.5 * bs], [180, 0, 0], { parent: bk, gloss: true, side: 2 });
    const tar = b.p('sphere', hot ? 0xff6a1a : TAR, [0, 0.02, 0], [0.38 * bs, 0.12, 0.38 * bs], null, { parent: bk, gloss: !hot, glow: hot ? 2.2 : 0 });
    if (hot) b.a(tar, 'pulse', { amp: 0.12, sp: 4 });
    muzzles.push(muzzleAt(bk, [0, 0.2, 0]));
  };
  if (L >= 4) { arm(-0.22, 0); arm(0.22, 1.5); } else arm(0, 0);
  // boiling cauldron
  const cs = L >= 2 ? 1.25 : 1;
  const cau = b.g([0.85, 0, -0.55], null, yaw);
  around(3, (a) => b.p('cyl8', IRON2, [Math.cos(a) * 0.25 * cs, 0.18, Math.sin(a) * 0.25 * cs], [0.05, 0.36, 0.05], null, { parent: cau, shadow: false }));
  for (let i = 0; i < 3; i++) {
    const f = b.p('cone', i % 2 ? 0xffd24a : 0xff6a1a, [Math.cos(i * 2.1) * 0.1, 0.18, Math.sin(i * 2.1) * 0.1], [0.14 * cs, 0.3 * cs, 0.14 * cs], null, { parent: cau, glow: 2.4, shadow: false });
    b.a(f, 'pulse', { amp: 0.3, sp: 8 + i });
  }
  b.p('sphere', IRON2, [0, 0.5 * cs, 0], [0.62 * cs, 0.48 * cs, 0.62 * cs], null, { parent: cau, gloss: true });
  b.p('cyl', TAR, [0, 0.66 * cs, 0], [0.52 * cs, 0.02, 0.52 * cs], null, { parent: cau, gloss: true, shadow: false });
  for (let i = 0; i < 3; i++) {
    const bb = b.p('hemi', 0x3a2e22, [Math.cos(i * 2) * 0.14 * cs, 0.66 * cs, Math.sin(i * 2) * 0.14 * cs], 0.12 * cs, null, { parent: cau, gloss: true, shadow: false });
    b.a(bb, 'pulse', { amp: 0.5, sp: 3 + i * 1.3 });
  }
  puff(b, cau, [0, 0.95 * cs, 0], 0x5a5048, 2, 0.8);
  if (L >= 3) for (const [x, z] of [[-0.85, -0.5], [-0.95, 0.2]]) {
    const br = b.g([x, 0, z], null, yaw);
    b.p('cyl', 0xc8862a, [0, 0.3, 0], [0.42, 0.6, 0.42], null, { parent: br, gloss: true });
    for (let k = 0; k < 2; k++) ring(b, IRON2, [0, 0.1 + k * 0.4, 0], 0.22, br, { thin: true, th: 3 });
    b.p('sphere', 0xffb020, [0, 0.62, 0], [0.3, 0.06, 0.3], null, { parent: br, glow: 1.4, shadow: false });
  }
  if (L >= 6) {
    const lake = b.p('ring', TAR, [0, 0.04, 0], 2.9, null, { gloss: true });
    const ban = b.g([-0.5, 0.5, 0.6], null, yaw);
    b.p('cyl8', OAK2, [0, 0.7, 0], [0.04, 1.4, 0.04], null, { parent: ban });
    const fg = b.g([0, 1.25, 0], null, ban);
    b.a(fg, 'swing', { ax: 'y', amp: 0.4, sp: 2.4 });
    b.p('box', TAR, [0, 0, -0.25], [0.02, 0.35, 0.5], null, { parent: fg });
    b.p('box', 0xff6a1a, [0.02, 0, -0.25], [0.01, 0.1, 0.3], null, { parent: fg, glow: 2, shadow: false });
    goldTrim(b, y + 0.02, 0.9);
  }
  return { yaw, muzzles };
};
