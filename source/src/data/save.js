// Profile, progression, settings, quests and rewards. Stored in localStorage (Electron keeps it per user).
import { STARTERS, TOWER_MAP, TOWERS } from './towers.js';
import { MODES } from './modes.js';
import { MAPS } from './maps.js';
import { rng, hashStr } from '../world/noise.js';
import { VERSION_ID } from './changelog.js';
import { SKIN_MAP, RARITIES, ROLL_COST, ROLL10_COST, rollOne } from './skins.js';

const KEY = 'shape-road-profile-v1';

export const DEFAULT_SETTINGS = {
  master: 0.8,
  sfx: 0.8,
  music: 0.45,
  pixel: 2,
  colorStyle: 0,
  shadows: 2,
  grass: 1,
  bloom: true,
  numbers: true,
  fps: false,
  camSens: 1,
  edgePan: false,
  autoSkip: false,
  fullscreen: false,
  quality: 1,
};

function fresh() {
  return {
    v: 1,
    username: '',
    shards: 250,
    xp: 0,
    owned: [...STARTERS],
    loadout: [...STARTERS],
    wins: {},
    cleared: {},
    best: {},
    stats: { games: 0, wins: 0, kills: 0, bossKills: 0, placed: 0, waves: 0, coop: 0 },
    quests: null,
    settings: { ...DEFAULT_SETTINGS },
    seenChangelog: '',
    codex: {},
    skins: { owned: [], equipped: {}, pity: 0, rolls: 0 },
    created: Date.now(),
  };
}

export const profile = load();

function load() {
  let p = null;
  try {
    p = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch (e) {}
  const f = fresh();
  if (!p || typeof p !== 'object') return f;
  const out = { ...f, ...p, settings: { ...f.settings, ...(p.settings || {}) }, stats: { ...f.stats, ...(p.stats || {}) } };
  out.owned = [...new Set([...(out.owned || []), ...STARTERS])].filter((id) => TOWER_MAP[id]);
  out.loadout = (out.loadout || []).filter((id) => out.owned.includes(id) && !TOWER_MAP[id].archived).slice(0, 6);
  const sk = { ...f.skins, ...(p.skins || {}) };
  sk.owned = (sk.owned || []).filter((id) => SKIN_MAP[id]);
  sk.equipped = Object.fromEntries(Object.entries(sk.equipped || {}).filter(([t, id]) => SKIN_MAP[id] && SKIN_MAP[id].tower === t && sk.owned.includes(id)));
  out.skins = sk;
  return out;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(profile));
  } catch (e) {}
}

export function level(xp = profile.xp) {
  return Math.floor(Math.sqrt(xp / 120)) + 1;
}
export function levelProgress(xp = profile.xp) {
  const L = level(xp);
  const a = (L - 1) ** 2 * 120, b = L ** 2 * 120;
  return (xp - a) / (b - a);
}

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// ---------------------------------------------------------------- quests
const QUEST_TEMPLATES = [
  (r) => ({ type: 'kills', target: 250 + Math.floor(r() * 5) * 100, reward: 160, text: (t) => `Defeat ${t} enemies` }),
  (r) => ({ type: 'waves', target: 25 + Math.floor(r() * 4) * 10, reward: 150, text: (t) => `Clear ${t} waves` }),
  (r) => ({ type: 'win', target: 1, reward: 260, text: () => 'Win a match on Normal or harder' }),
  (r) => ({ type: 'boss', target: 2, reward: 200, text: (t) => `Defeat ${t} bosses or minibosses` }),
  (r) => {
    const cats = ['offense', 'defense', 'support'];
    const c = cats[Math.floor(r() * 3)];
    return { type: 'place_' + c, target: 12, reward: 140, text: (t) => `Place ${t} ${c} towers` };
  },
  (r) => {
    const m = MAPS[Math.floor(r() * MAPS.length)];
    return { type: 'map_' + m.id, target: 1, reward: 240, text: () => `Win a match on ${m.name}` };
  },
  (r) => ({ type: 'upgrades', target: 30, reward: 140, text: (t) => `Buy ${t} tower upgrades` }),
  (r) => ({ type: 'coop', target: 1, reward: 250, text: () => 'Finish a LAN co-op match' }),
];

export function questText(q) {
  const tpl = QUEST_TEMPLATES[q.tpl];
  const made = tpl(rng(q.seed));
  return made.text(q.target);
}

export function ensureQuests() {
  const d = today();
  if (profile.quests && profile.quests.day === d) return profile.quests;
  const r = rng(hashStr(d + profile.username));
  const picks = new Set();
  while (picks.size < 3) picks.add(Math.floor(r() * QUEST_TEMPLATES.length));
  const list = [...picks].map((tpl, i) => {
    const seed = hashStr(d + 'q' + i);
    const q = QUEST_TEMPLATES[tpl](rng(seed));
    return { tpl, seed, type: q.type, target: q.target, reward: q.reward, progress: 0, claimed: false };
  });
  profile.quests = { day: d, list };
  save();
  return profile.quests;
}

export function dailyDeal() {
  const r = rng(hashStr(today() + 'deal'));
  const pool = TOWERS.filter((t) => t.price > 0 && !t.archived && !profile.owned.includes(t.id));
  if (!pool.length) return null;
  return { id: pool[Math.floor(r() * pool.length)].id, off: 0.3 };
}

export function priceOf(id) {
  const t = TOWER_MAP[id];
  const deal = dailyDeal();
  if (deal && deal.id === id) return Math.round(t.price * (1 - deal.off));
  return t.price;
}

export function buyTower(id) {
  const p = priceOf(id);
  if (TOWER_MAP[id].archived || profile.owned.includes(id) || profile.shards < p) return false;
  profile.shards -= p;
  profile.owned.push(id);
  save();
  return true;
}

// ---------------------------------------------------------------- skins (1.5)
// The title easter egg's gift. Too big for exact maths, so it is effectively endless.
export const EGG_SHARDS = 99999999999999999999999;

// Rolls `count` skins (10 rolls get the bundle price). Returns [{ skin, dup, refund }] or null if too poor.
export function rollSkins(count) {
  const cost = count >= 10 ? ROLL10_COST : ROLL_COST * count;
  if (profile.shards < cost) return null;
  profile.shards -= cost;
  const S = profile.skins;
  const out = [];
  for (let i = 0; i < count; i++) {
    const skin = rollOne(Math.random, S.pity);
    S.rolls++;
    S.pity = skin.rarity === 'catastrophic' ? 0 : S.pity + 1;
    const dup = S.owned.includes(skin.id);
    const refund = dup ? RARITIES[skin.rarity].refund : 0;
    if (dup) profile.shards += refund;
    else S.owned.push(skin.id);
    out.push({ skin, dup, refund });
  }
  save();
  return out;
}

export function equipSkin(tower, skinId) {
  const S = profile.skins;
  if (skinId && (!S.owned.includes(skinId) || SKIN_MAP[skinId].tower !== tower)) return false;
  if (skinId) S.equipped[tower] = skinId;
  else delete S.equipped[tower];
  save();
  return true;
}
export const equippedSkin = (tower) => (profile.skins && profile.skins.equipped[tower]) || null;

// ---------------------------------------------------------------- rewards
export const MAP_TIER_MUL = { 1: 1, 2: 1.1, 3: 1.2, 4: 1.3, 5: 1.45 };

export function computeRewards({ modeId, mapId, result, wave, modifiers, coop }) {
  const M = MODES[modeId];
  const map = MAPS.find((m) => m.id === mapId);
  const tier = MAP_TIER_MUL[map ? map.tier : 1] || 1;
  const modBonus = 1 + (modifiers || []).reduce((a, id) => a + ({ swift: 0.25, tough: 0.3, poor: 0.2, nosupport: 0.3, glass: 0.35 }[id] || 0), 0);
  const cleared = Math.max(0, result === 'won' ? wave : wave - 1);
  let shards = M.shards.perWave * cleared;
  if (result === 'won') shards += M.shards.win;
  const key = `${mapId}|${modeId}`;
  const first = result === 'won' && !profile.cleared[key];
  let firstBonus = first ? Math.round(M.shards.win * 0.5) : 0;
  shards = Math.round(shards * tier * modBonus) + firstBonus;
  if (coop) shards = Math.round(shards * 1.1);
  const xp = Math.round(cleared * M.xp * tier + (result === 'won' ? M.xp * 10 : 0));
  return { shards, xp, first, firstBonus, cleared, tier, modBonus };
}

export function applyMatchResult({ modeId, mapId, result, wave, modifiers, coop, stats, localId }) {
  const rw = computeRewards({ modeId, mapId, result, wave, modifiers, coop });
  const beforeLevel = level();
  profile.shards += rw.shards;
  profile.xp += rw.xp;
  const afterLevel = level();
  const levelBonus = (afterLevel - beforeLevel) * 100;
  profile.shards += levelBonus;
  profile.stats.games++;
  profile.stats.kills += stats.kills;
  profile.stats.bossKills += stats.bossKills + stats.miniKills;
  profile.stats.waves += rw.cleared;
  profile.stats.placed += stats.placed[localId] || 0;
  if (coop) profile.stats.coop++;
  if (result === 'won') {
    profile.stats.wins++;
    profile.wins[modeId] = (profile.wins[modeId] || 0) + 1;
    profile.cleared[`${mapId}|${modeId}`] = true;
  }
  if (modeId === 'endless') {
    const k = `${mapId}|endless`;
    profile.best[k] = Math.max(profile.best[k] || 0, wave);
  } else {
    const k = `${mapId}|${modeId}`;
    profile.best[k] = Math.max(profile.best[k] || 0, wave);
  }
  // quests
  const q = ensureQuests();
  for (const it of q.list) {
    if (it.claimed) continue;
    let add = 0;
    if (it.type === 'kills') add = stats.kills;
    else if (it.type === 'waves') add = rw.cleared;
    else if (it.type === 'win') add = result === 'won' && modeId !== 'easy' ? 1 : 0;
    else if (it.type === 'boss') add = stats.bossKills + stats.miniKills;
    else if (it.type.startsWith('place_')) add = (stats.placedCat && stats.placedCat[it.type.slice(6)]) || 0;
    else if (it.type.startsWith('map_')) add = result === 'won' && it.type.slice(4) === mapId ? 1 : 0;
    else if (it.type === 'upgrades') add = stats.myUpgrades || 0;
    else if (it.type === 'coop') add = coop ? 1 : 0;
    it.progress = Math.min(it.target, it.progress + add);
  }
  save();
  return { ...rw, levelBonus, level: afterLevel, leveled: afterLevel > beforeLevel };
}

export function claimQuest(i) {
  const q = ensureQuests();
  const it = q.list[i];
  if (!it || it.claimed || it.progress < it.target) return 0;
  it.claimed = true;
  profile.shards += it.reward;
  save();
  return it.reward;
}

export function markSeen(enemyId) {
  if (!profile.codex[enemyId]) {
    profile.codex[enemyId] = 1;
    return true;
  }
  return false;
}

export function markChangelogSeen() {
  profile.seenChangelog = VERSION_ID;
  save();
}
