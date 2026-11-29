// Game modes + deterministic wave generator.
import { ENEMIES } from './enemies.js';
import { rng } from '../world/noise.js';

export const MODES = {
  easy: {
    id: 'easy', name: 'Easy', waves: 20, lives: 150, cash: 700, color: '#7be495', enemies: 'easy',
    desc: 'A relaxed stroll against the Meadow Sprites. 20 waves.',
    hp: [0.07, 0.002], budget: [8, 1.8, 0.03], bonus: [150, 30, 1.0], intermission: 6,
    minis: { 10: ['grandbloblet'], 15: ['briarbrute'] }, boss: 'thornhorn',
    shards: { win: 220, perWave: 6 }, xp: 8,
  },
  normal: {
    id: 'normal', name: 'Normal', waves: 30, lives: 100, cash: 650, color: '#e6b04a', enemies: 'normal',
    desc: 'The standard challenge. The Clockwork Brigade marches. 30 waves.',
    hp: [0.08, 0.003], budget: [9, 2.2, 0.04], bonus: [160, 32, 1.0], intermission: 6,
    minis: { 15: ['grandgear'], 25: ['mainspring'] }, boss: 'chronarch',
    shards: { win: 450, perWave: 10 }, xp: 12,
  },
  hard: {
    id: 'hard', name: 'Hard', waves: 35, lives: 80, cash: 650, color: '#ff5a4a', enemies: 'hard',
    desc: 'The Obsidian Legion, plus curses that weaken you as the match goes on. 35 waves.',
    hp: [0.08, 0.0028], budget: [10, 2.5, 0.05], bonus: [170, 34, 1.0], intermission: 5,
    minis: { 12: ['ironclad'], 24: ['hydra'], 30: ['ironclad', 'hydra'] }, boss: 'vulkaros',
    debuffWaves: [6, 13, 20, 27, 32],
    shards: { win: 900, perWave: 18 }, xp: 18,
  },
  cata: {
    id: 'cata', name: 'Catastrophic', waves: 45, lives: 60, cash: 800, color: '#3ff0d0', enemies: 'cata',
    desc: 'The Ancient Ruins awaken. Only the strongest loadouts survive. 45 waves.',
    hp: [0.075, 0.0025], budget: [11, 2.6, 0.055], bonus: [200, 38, 0.9], intermission: 5,
    minis: { 15: ['weeping'], 30: ['dawnwarden', 'duskwarden'], 38: ['pharaoh'] }, boss: 'aeon',
    shards: { win: 1800, perWave: 30 }, xp: 26,
  },
  endless: {
    id: 'endless', name: 'Endless', waves: Infinity, lives: 100, cash: 650, color: '#c08cff', enemies: 'mix',
    desc: 'Every family, forever, getting stronger. How far can you go?',
    hp: [0.07, 0.003], budget: [9, 2.2, 0.04], bonus: [160, 32, 1.0], intermission: 5,
    shards: { win: 0, perWave: 12 }, xp: 12,
  },
};

export const MODE_ORDER = ['easy', 'normal', 'hard', 'cata', 'endless'];

export const DEBUFFS = [
  { id: 'fog', name: 'Foggy Lenses', desc: 'Tower range -12%', icon: '🌫️' },
  { id: 'rust', name: 'Rusted Gears', desc: 'Tower fire rate -12%', icon: '⚙️' },
  { id: 'tax', name: 'Tax Collector', desc: 'Towers and upgrades cost +15%', icon: '💸' },
  { id: 'drought', name: 'Drought', desc: 'Wave income -30%', icon: '🌵' },
  { id: 'hides', name: 'Thick Hides', desc: 'Enemies have +20% health', icon: '🛡️' },
  { id: 'horde', name: 'Restless Horde', desc: 'Enemies move 12% faster', icon: '💨' },
  { id: 'brittle', name: 'Brittle Core', desc: 'Leaks cost double health', icon: '💔' },
];

export const MODIFIERS = [
  { id: 'swift', name: 'Swift Foes', desc: 'Enemies +20% speed', bonus: 0.25 },
  { id: 'tough', name: 'Tough Hides', desc: 'Enemies +30% health', bonus: 0.3 },
  { id: 'poor', name: 'Empty Pockets', desc: '-40% starting cash', bonus: 0.2 },
  { id: 'nosupport', name: 'Lone Fighters', desc: 'Support towers are disabled', bonus: 0.3 },
  { id: 'glass', name: 'Glass Core', desc: 'Core health is 25%', bonus: 0.35 },
];

function endlessScale(w) {
  let s = 1 + 0.07 * (w - 1) + 0.004 * (w - 1) * (w - 1);
  if (w > 40) s *= Math.pow(1.055, w - 40);
  return s;
}

export function hpScale(modeId, w) {
  const M = MODES[modeId];
  if (modeId === 'endless') return endlessScale(w);
  return 1 + M.hp[0] * (w - 1) + M.hp[1] * (w - 1) * (w - 1);
}

// End-of-wave cash. Grows every wave, and faster the deeper you go.
export function waveBonus(modeId, w) {
  const M = MODES[modeId];
  const [base, lin, quad = 0] = M.bonus;
  return Math.round(base + lin * w + quad * w * w);
}

function endlessPool(w) {
  const out = [];
  for (const e of Object.values(ENEMIES)) {
    if (e.child || e.boss || e.mini) continue;
    let unlock = e.wave;
    if (e.mode === 'normal') unlock = 6 + e.wave * 0.8;
    else if (e.mode === 'hard') unlock = 18 + e.wave * 0.8;
    else if (e.mode === 'cata') unlock = 45 + e.wave;
    // older families retire as the stronger ones arrive
    let retire = 999;
    if (e.mode === 'easy') retire = 34;
    else if (e.mode === 'normal') retire = 60;
    if (w >= unlock && w < retire) out.push({ e, unlock });
  }
  return out;
}

// 1.4 doubled the final bosses' base HP; Endless keeps its old curve by halving these.
const ENDLESS_BOSSES = [
  { id: 'thornhorn', mul: 2 },
  { id: 'chronarch', mul: 0.5 },
  { id: 'vulkaros', mul: 0.275 },
  { id: 'aeon', mul: 0.2 },
];
const ENDLESS_MINIS = ['grandbloblet', 'briarbrute', 'grandgear', 'mainspring', 'ironclad', 'hydra', 'weeping', 'pharaoh'];

/**
 * Returns { groups:[{unit,count,gap,delay,path,hpMul?}], kind:'normal'|'mini'|'boss' }
 * path: -1 = alternate across all paths, otherwise path index.
 */
export function genWave(modeId, w, seed, pathCount = 1) {
  const M = MODES[modeId];
  const r = rng((seed * 7919 + w * 104729) >>> 0);
  let budget = M.budget[0] + M.budget[1] * w + M.budget[2] * w * w;
  let pool;
  if (modeId === 'endless') pool = endlessPool(w).map((x) => x.e);
  else pool = Object.values(ENEMIES).filter((e) => e.mode === M.enemies && !e.child && !e.boss && !e.mini && e.wave <= w);
  const groups = [];
  let kind = 'normal';
  const isFinal = w === M.waves;
  let special = [];
  let specialMul = 1;
  if (modeId === 'endless') {
    if (w % 25 === 0) {
      const k = (w / 25 - 1) % ENDLESS_BOSSES.length;
      const cycle = Math.floor((w / 25 - 1) / ENDLESS_BOSSES.length);
      special = [ENDLESS_BOSSES[k].id];
      specialMul = ENDLESS_BOSSES[k].mul * Math.pow(2.2, cycle);
      kind = 'boss';
    } else if (w % 10 === 0) {
      const idx = Math.min(ENDLESS_MINIS.length - 1, Math.floor(w / 10) - 1 + Math.floor(r() * 2));
      special = [ENDLESS_MINIS[idx % ENDLESS_MINIS.length]];
      specialMul = Math.max(1, endlessScale(w) / 6);
      kind = 'mini';
    }
  } else if (isFinal) {
    special = [M.boss];
    kind = 'boss';
  } else if (M.minis && M.minis[w]) {
    special = M.minis[w];
    kind = 'mini';
  }
  if (kind === 'boss') budget *= 0.45;
  else if (kind === 'mini') budget *= 0.65;

  // choose featured types
  const sorted = [...pool].sort((a, b) => b.wave - a.wave);
  const fresh = sorted.filter((e) => e.wave >= w - 2);
  const want = Math.min(pool.length, 1 + (w >= 4 ? 1 : 0) + (w >= 12 ? 1 : 0) + (w >= 8 && r() < 0.4 ? 1 : 0));
  const chosen = [];
  if (fresh.length && modeId !== 'endless') chosen.push(fresh[0]);
  let guard = 0;
  while (chosen.length < want && guard++ < 50) {
    const e = pool[Math.floor(r() * pool.length)];
    if (!chosen.includes(e)) chosen.push(e);
  }
  if (!chosen.length && pool.length) chosen.push(pool[0]);
  // weights: heavier enemies get slightly larger shares
  const weights = chosen.map((e) => 0.7 + r() * 0.6);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const parts = chosen.map((e, i) => ({ e, share: (budget * weights[i]) / wsum }));
  parts.sort((a, b) => a.e.threat - b.e.threat);
  let delay = 0;
  const maxPer = Math.max(8, Math.floor(70 / chosen.length));
  for (const p of parts) {
    let count = Math.max(1, Math.round(p.share / Math.max(0.3, p.e.threat)));
    count = Math.min(count, maxPer);
    let gap = Math.max(0.3, 0.95 - w * 0.012);
    if (p.e.threat >= 8) gap *= 2.0;
    else if (p.e.threat < 0.5) gap *= 0.35;
    else if (p.e.speed > 4.5) gap *= 0.7;
    groups.push({ unit: p.e.id, count, gap, delay, path: -1 });
    delay += count * gap * 0.55 + 1.0;
  }
  if (special.length) {
    const sd = kind === 'boss' ? delay + 3 : delay * 0.6 + 2;
    special.forEach((id, i) => {
      groups.push({ unit: id, count: 1, gap: 1, delay: sd + i * 4, path: pathCount > 1 ? i % pathCount : 0, hpMul: specialMul, special: true });
    });
  }
  return { groups, kind };
}

// Counts total enemies a wave will spawn (excludes split children)
export function waveCount(wave) {
  return wave.groups.reduce((a, g) => a + g.count, 0);
}
