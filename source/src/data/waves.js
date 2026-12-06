// Wave director (1.6). Instead of one random mix after another, every wave gets a role, chosen per match from the
// seed so co-op stays in sync. A tension meter rises with hard waves and asks for a breather when it runs high,
// cooldowns stop a role repeating too soon, and "due" timers make sure each check still comes around.
//
//   intro      a newly unlocked enemy is shown off first, then mixed in
//   swarm      huge numbers of the cheapest enemies, packed tight
//   heavy      a DPS check: the toughest enemies in the pool, close together (beatable, but it hurts)
//   stealth    mostly hidden enemies: a detection check
//   air        mostly flying enemies: an anti-air check
//   rush       the fastest enemies in a dense stream
//   armor      armoured enemies: an armour-piercing check
//   escort     tanks travelling with healers / shielders / speed-boosters
//   splitter   enemies that burst into more enemies
//   crescendo  starts thin, ends in a flood
//   pincer     multi-path maps only: a different enemy on every lane, all at once
//   reprise    an earlier miniboss returns, more of them each time, at its original strength
//   breather   a light wave to catch your breath and build up
//   standard   a plain mix
//   spotlight  (1.7) a wave or two after a debut: a short, sharp wave of just the newcomer
//
// 1.7 makes every wave busier and harder, scaled by each mode's intensity:
//   - older enemies get promoted with modifiers (Hulking, Quickened, Cloaked, Regenerating, Taunting)
//   - groups interleave in rhythms (fast / slow / fast...) instead of arriving one block at a time
//   - late waves stack extra squads (air, hidden, tanks, supports, rushers) so every threat stays live
//   - the budget ramps harder toward the end of the match
import { ENEMIES } from './enemies.js';
import { MOD, MOD_INFO } from './mods.js';
import { rng } from '../world/noise.js';

export const ARCHETYPES = {
  standard: { title: null, color: '#ffffff' },
  intro: { title: 'New enemy', color: '#7fd8ff' },
  swarm: { title: 'Swarm!', color: '#ffd24a' },
  heavy: { title: 'Heavy Assault', color: '#ff7a4a' },
  stealth: { title: 'Hidden Strike', color: '#c08cff' },
  air: { title: 'Air Raid', color: '#7fd8ff' },
  rush: { title: 'Blitz', color: '#ffe066' },
  armor: { title: 'Iron Wall', color: '#c8d0dc' },
  escort: { title: 'Escort', color: '#8be05a' },
  splitter: { title: 'Splitters', color: '#ff9ad0' },
  crescendo: { title: 'Crescendo', color: '#ffb347' },
  pincer: { title: 'Pincer Attack', color: '#ff6a8a' },
  reprise: { title: 'Miniboss Return', color: '#ffb347' },
  breather: { title: 'Lull', color: '#9fe8b0' },
  spotlight: { title: 'Spotlight', color: '#7fd8ff' },
};

// how much of the wave budget each role spends, how hard it pushes the tension meter, its cooldown and when it's overdue
const ROLE = {
  standard: { budget: 1.0, tension: 0.4, cd: 0, base: 2.6 },
  intro: { budget: 0.9, tension: 0.3, cd: 0, base: 0 },
  swarm: { budget: 1.1, tension: 1.4, cd: 3, base: 1.6, due: 6 },
  heavy: { budget: 1.0, tension: 1.8, cd: 4, base: 1.5, due: 8 },
  stealth: { budget: 0.95, tension: 1.4, cd: 4, base: 1.4, due: 8 },
  air: { budget: 1.0, tension: 1.3, cd: 4, base: 1.4, due: 7 },
  rush: { budget: 1.0, tension: 1.1, cd: 4, base: 1.1 },
  armor: { budget: 1.05, tension: 1.3, cd: 5, base: 1.0 },
  escort: { budget: 1.05, tension: 1.1, cd: 5, base: 1.0 },
  splitter: { budget: 1.05, tension: 1.0, cd: 5, base: 0.9 },
  crescendo: { budget: 1.05, tension: 1.2, cd: 5, base: 0.9 },
  pincer: { budget: 1.05, tension: 1.2, cd: 4, base: 1.2 },
  reprise: { budget: 0.6, tension: 0.8, cd: 2, base: 2.4, due: 3 },
  breather: { budget: 0.55, tension: 0, cd: 3, base: 0.3 },
  spotlight: { budget: 0.75, tension: 1.2, cd: 0, base: 0 },
};
const SPIKES = ['swarm', 'heavy', 'stealth', 'air', 'rush', 'armor', 'escort', 'splitter', 'crescendo', 'pincer', 'reprise'];
const REPRISE_COUNTS = [2, 3, 4, 6, 8];
const REPRISE_HP = 0.8; // returning minibosses come back a little worn
const MAX_ENEMIES = 170;

// 1.7: how hard each mode leans on the dynamic tricks (modifiers, rhythms, layers, late ramp, spotlights)
const INTENSITY = { easy: 0.55, normal: 1.1, hard: 1.45, cata: 1.85, endless: 1.2 };
// and how much harder its waves get overall: a flat bump plus a ramp that builds toward the last wave
const HARDER = { easy: [1.12, 0.22], normal: [1.28, 0.5], hard: [1.12, 0.3], cata: [1.06, 0.28], endless: [1.1, 0.3] };
// budget cost of a modifier (Hulking doubles health, so it nearly doubles the threat)
const MOD_COST = { [MOD.HULK]: 1.85, [MOD.QUICK]: 1.35, [MOD.CLOAK]: 1.3, [MOD.REGEN]: 1.2, [MOD.TAUNT]: 1.15 };
const modCost = (mods) => MOD_INFO.reduce((k, m) => (mods & m.bit ? k * MOD_COST[m.bit] : k), 1);
const progressOf = (ctx, w) => Math.min(1, w / (ctx.waves && ctx.waves !== Infinity ? ctx.waves : 50));

const support = (e) => !!(e.heal || e.shieldAura || e.speedAura);
const fast = (e) => e.speed >= 5.4;
const hashStr = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);

// ---------------------------------------------------------------- planning (which role each wave plays)
const plans = new Map();

function plan(ctx, upTo) {
  const key = `${ctx.modeId}|${ctx.seed}|${ctx.pathCount}`;
  let P = plans.get(key);
  if (!P) {
    P = { list: [null], r: rng((ctx.seed * 2654435761 + hashStr(ctx.modeId) + ctx.pathCount * 97) >>> 0), tension: 0, last: {}, firstOk: {}, minis: [], reprises: {}, spots: [] };
    plans.set(key, P);
    if (plans.size > 24) plans.delete(plans.keys().next().value);
  }
  for (let i = P.list.length; i <= upTo; i++) P.list.push(decide(ctx, P, i));
  return P;
}

function decide(ctx, P, i) {
  const r = P.r;
  const pool = ctx.poolAt(i);
  const sp = ctx.specialAt(i);
  const next = ctx.specialAt(i + 1);
  P.tension *= 0.8;
  if (sp.kind === 'boss' || sp.kind === 'mini') {
    const dec = { arch: sp.kind };
    if (sp.kind === 'mini') {
      // a new miniboss brings the first one back along with it, in a bigger pack than last time
      const old = P.minis.find((m) => m.wave <= i - 3 && !sp.special.includes(m.id));
      if (old && !(P.last.reprise >= i - 1)) {
        const n = P.reprises[old.id] || 0;
        P.reprises[old.id] = n + 1;
        P.last.reprise = i; // counts as a return, so the next one isn't the very next wave
        // tag-alongs on a new miniboss's wave are the pushovers: capped at three and weaker still
        dec.guest = { id: old.id, count: Math.min(3, REPRISE_COUNTS[Math.min(n, REPRISE_COUNTS.length - 1)]), mul: old.mul * 0.6 };
      }
      for (const id of sp.special) if (!P.minis.find((m) => m.id === id)) P.minis.push({ id, wave: i, mul: sp.specialMul || 1 });
    }
    P.tension += 2;
    return dec;
  }
  // a brand-new enemy always gets its introduction
  const fresh = pool.filter((e) => ctx.unlockOf(e) === i).sort((a, b) => b.threat - a.threat);
  // ...but intros don't get to take over: never three in a row (two in Endless, where whole families keep arriving)
  const wasIntro = (k) => !!(P.list[i - k] && P.list[i - k].arch === 'intro');
  const tooMany = ctx.modeId === 'endless' ? wasIntro(1) : wasIntro(1) && wasIntro(2);
  if (fresh.length && !tooMany) {
    P.tension += ROLE.intro.tension;
    const dec = { arch: 'intro', feature: fresh[0].id };
    // debut, then test: most newcomers get a wave of their own soon after (more often in the harder modes)
    const I = INTENSITY[ctx.modeId] ?? 1;
    if (r() < Math.min(0.7, 0.15 + 0.25 * I)) P.spots.push({ id: fresh[0].id, from: i });
    const m = P.minis.filter((x) => x.wave <= i - 3)[0];
    if (m) {
      if (P.firstOk.reprise === undefined) P.firstOk.reprise = i;
      P.slack = P.slack || {};
      if (P.slack.reprise === undefined) P.slack.reprise = Math.floor(r() * 3);
      if (i - (P.last.reprise || P.firstOk.reprise) - ROLE.reprise.due - P.slack.reprise >= 0) {
        const n = P.reprises[m.id] || 0;
        P.reprises[m.id] = n + 1;
        P.last.reprise = i;
        delete P.slack.reprise;
        dec.guest = { id: m.id, count: Math.min(4, REPRISE_COUNTS[Math.min(n, REPRISE_COUNTS.length - 1)]), mul: m.mul * REPRISE_HP };
      }
    }
    return dec;
  }
  // a recent debut gets its spotlight wave two to four waves later, once you've had a wave to adapt
  P.spots = P.spots.filter((s) => i - s.from <= 5);
  const spot = P.spots.find((s) => i - s.from >= 2 && (i - s.from >= 4 || r() < 0.55));
  if (spot && P.tension < 4.5 && next.kind !== 'boss' && !(P.list[i - 1] && P.list[i - 1].arch === 'spotlight')) {
    P.spots.splice(P.spots.indexOf(spot), 1);
    P.tension += ROLE.spotlight.tension;
    P.last.spotlight = i;
    return { arch: 'spotlight', feature: spot.id };
  }
  const has = {
    swarm: i >= 4 && pool.some((e) => e.threat <= 2),
    heavy: i >= 6 && pool.some((e) => e.threat >= 5),
    stealth: pool.some((e) => e.stealth && ctx.unlockOf(e) <= i - 2),
    air: pool.some((e) => e.flying && ctx.unlockOf(e) <= i - 2),
    rush: i >= 5 && pool.filter(fast).length > 0,
    armor: i >= 8 && pool.some((e) => (e.armor || 0) >= 0.3),
    escort: pool.some((e) => support(e) && ctx.unlockOf(e) <= i - 2) && pool.some((e) => e.threat >= 4),
    splitter: pool.some((e) => e.split && ctx.unlockOf(e) <= i - 2),
    crescendo: i >= 7 && pool.length >= 2,
    pincer: ctx.pathCount > 1 && i >= 5 && pool.length >= 2,
    reprise: P.minis.some((m) => m.wave <= i - 3),
    breather: i >= 6,
    standard: true,
  };
  const prev = P.list[i - 1] && P.list[i - 1].arch;
  const w = {}, overdue = [];
  for (const [k, R] of Object.entries(ROLE)) {
    if (k === 'intro' || k === 'spotlight' || !has[k]) continue;
    if (P.firstOk[k] === undefined && i > 3) P.firstOk[k] = i;
    if (i <= 3 && k !== 'standard') continue;
    if (k !== 'standard' && k === prev) continue;
    if (P.last[k] && i - P.last[k] <= R.cd) continue;
    let x = R.base;
    // checks must come around: once one is overdue (with a little random slack) it takes the next free wave
    if (R.due) {
      P.slack = P.slack || {};
      if (P.slack[k] === undefined) P.slack[k] = Math.floor(r() * 3);
      const late = i - (P.last[k] || P.firstOk[k]) - R.due - P.slack[k];
      if (late >= 0) overdue.push([k, late]);
    }
    if (SPIKES.includes(k) && P.tension >= 3) x *= 0.45;
    if (next.kind === 'boss' || next.kind === 'mini') x *= k === 'breather' ? 2.5 : k === 'heavy' ? 0.5 : 1;
    w[k] = x;
  }
  if (has.breather && w.breather !== undefined) w.breather = P.tension >= 2.6 ? Math.max(w.breather, 3) : w.breather;
  let arch = 'standard';
  if (overdue.length && P.tension < 4) {
    overdue.sort((a, b) => b[1] - a[1] || r() - 0.5);
    arch = overdue[0][0];
  } else {
    const tot = Object.values(w).reduce((a, b) => a + b, 0);
    let v = r() * tot;
    for (const [k, x] of Object.entries(w)) if ((v -= x) <= 0) { arch = k; break; }
  }
  if (P.slack) delete P.slack[arch];
  // an overdue miniboss return that lost out to another role rides along with it instead
  const ride = arch !== 'reprise' && arch !== 'breather' && overdue.some(([k]) => k === 'reprise');
  P.last[arch] = i;
  if (arch === 'breather') P.tension = Math.max(0, P.tension - 2.5);
  else P.tension += ROLE[arch].tension;
  const dec = { arch };
  if (ride) {
    const m = P.minis.filter((x) => x.wave <= i - 3)[0];
    const n = P.reprises[m.id] || 0;
    P.reprises[m.id] = n + 1;
    P.last.reprise = i;
    if (P.slack) delete P.slack.reprise;
    dec.guest = { id: m.id, count: Math.min(4, REPRISE_COUNTS[Math.min(n, REPRISE_COUNTS.length - 1)]), mul: m.mul * REPRISE_HP };
  }
  if (arch === 'reprise') {
    // the earliest miniboss is favoured, and every return brings more of them
    const seen = P.minis.filter((m) => m.wave <= i - 3);
    // mostly the mode's first miniboss (it's the one that should become a pushover), now and then a later one
    const m = seen.length > 1 && r() < 0.3 ? seen[1 + Math.floor(r() * (seen.length - 1))] : seen[0];
    const n = P.reprises[m.id] || 0;
    P.reprises[m.id] = n + 1;
    dec.feature = m.id;
    dec.count = REPRISE_COUNTS[Math.min(n, REPRISE_COUNTS.length - 1)];
    dec.mul = m.mul * REPRISE_HP;
  }
  return dec;
}

// ---------------------------------------------------------------- building a wave from its role
function gapFor(e, w) {
  let gap = Math.max(0.3, 0.95 - w * 0.012);
  if (e.threat >= 8) gap *= 2.0;
  else if (e.threat < 0.5) gap *= 0.35;
  else if (e.speed > 4.5 * 1.32) gap *= 0.7;
  return gap;
}

/**
 * ctx: { modeId, seed, pathCount, budgetAt(w), poolAt(w), specialAt(w) -> { kind, special:[ids], specialMul }, unlockOf(e) }
 * Returns { groups, kind, arch, title, color }.
 */
export function directWave(ctx, w) {
  const P = plan(ctx, w);
  const dec = P.list[w];
  const r = rng((ctx.seed * 7919 + w * 104729) >>> 0);
  const pool = ctx.poolAt(w);
  const sp = ctx.specialAt(w);
  const groups = [];
  let total = 0, delay = 0;
  let budget = ctx.budgetAt(w);
  const kind = sp.kind || 'normal';
  const I = INTENSITY[ctx.modeId] ?? 1;
  const prog = progressOf(ctx, w);
  // 1.7: everything is harder, most of all toward the end of a match and in the harder modes
  const [flat, ramp] = HARDER[ctx.modeId] || [1.1, 0.3];
  budget *= flat * (dec.arch === 'breather' ? 1 : 1 + ramp * prog * prog);
  // the final boss brings a bigger escort in the harder modes
  if (kind === 'boss') budget *= 0.45 * (1 + 0.3 * I);
  else if (kind === 'mini') budget *= 0.65;
  else budget *= ROLE[dec.arch].budget;

  const pick = (list, n) => {
    const out = [];
    const src = [...list];
    while (out.length < n && src.length) out.push(src.splice(Math.floor(r() * src.length), 1)[0]);
    return out;
  };
  // adds one group; returns its duration in seconds
  const add = (e, share, o = {}) => {
    if (!e || share <= 0) return 0;
    let count = Math.max(o.min ?? 1, Math.round(share / (Math.max(0.3, e.threat) * modCost(o.mods || 0))));
    count = Math.min(count, o.max ?? 70, MAX_ENEMIES - total);
    if (count <= 0) return 0;
    const gap = gapFor(e, w) * (o.gapMul ?? 1);
    const g = { unit: e.id, count, gap, delay: o.delay ?? delay, path: o.path ?? -1 };
    if (o.mods) g.mods = o.mods;
    if (o.noMod) g.noMod = true;
    groups.push(g);
    total += count;
    return count * gap;
  };
  // the next group starts partway through the last one, or right after it
  const after = (dur, overlap = r() < 0.35) => { delay += overlap ? dur * 0.3 + 0.5 : dur * 0.55 + 1.0; };
  const mix = (list, b, o = {}) => {
    if (!list.length) return;
    const ws = list.map(() => 0.7 + r() * 0.6), sum = ws.reduce((a, c) => a + c, 0);
    const parts = list.map((e, k) => ({ e, share: (b * ws[k]) / sum })).sort((a, c) => a.e.threat - c.e.threat);
    for (const p of parts) after(add(p.e, p.share, o), o.overlap);
  };
  const byThreat = [...pool].sort((a, b) => a.threat - b.threat);
  const newest = [...pool].sort((a, b) => ctx.unlockOf(b) - ctx.unlockOf(a));
  const others = (exclude) => pool.filter((e) => !exclude.includes(e));
  const standardMix = (b) => {
    const want = Math.min(pool.length, 1 + (w >= 4 ? 1 : 0) + (w >= 12 ? 1 : 0) + (w >= 8 && r() < 0.4 ? 1 : 0));
    const chosen = newest.length ? [newest[Math.floor(r() * Math.min(3, newest.length))]] : [];
    for (const e of pick(others(chosen), want - chosen.length)) chosen.push(e);
    // multi-path maps: sometimes each type takes its own lane
    if (ctx.pathCount > 1 && r() < 0.35) chosen.forEach((e, k) => add(e, b / chosen.length, { path: k % ctx.pathCount, delay: k * 1.5 }));
    else mix(chosen, b);
  };

  let title = ARCHETYPES[dec.arch] ? ARCHETYPES[dec.arch].title : null;
  const color = ARCHETYPES[dec.arch] ? ARCHETYPES[dec.arch].color : '#ffffff';
  switch (kind === 'normal' ? dec.arch : 'special') {
    case 'intro': {
      const F = ENEMIES[dec.feature];
      title = `New enemy: ${F.name}`;
      const rest = others([F]);
      let showShare = F.stealth || F.flying ? 0.35 : 0.5;
      if (rest.length) showShare = Math.min(showShare, (2 * F.threat) / budget); // big newcomers debut in ones and twos
      after(add(F, budget * (rest.length ? showShare : 1), { gapMul: 1.2, noMod: true }), false);
      if (rest.length) {
        const k = Math.min(rest.length, w >= 8 ? 2 : 1);
        mix([F, ...pick(rest, k)], budget * (1 - showShare));
      }
      break;
    }
    case 'swarm': {
      const cheap = byThreat.filter((e) => e.threat <= 2).slice(0, 2);
      const list = cheap.length ? cheap : byThreat.slice(0, 1);
      const d1 = add(list[0], budget * 0.6, { gapMul: 0.45, max: 110 });
      delay += d1 * 0.45;
      add(list[list.length - 1], budget * 0.4, { gapMul: 0.45, max: 90 });
      // the swarm's leftovers turn into a few tougher stragglers
      if (total >= MAX_ENEMIES - 5) add(byThreat[byThreat.length - 1], budget * 0.08, { delay: delay + 4, max: 3 });
      break;
    }
    case 'heavy': {
      // only enemies you've had a few waves to learn: a test of damage, not a surprise
      const known = pool.filter((e) => e.threat >= 4 && ctx.unlockOf(e) <= w - 3);
      const top = (known.length ? known : pool.filter((e) => e.threat >= 4)).sort((a, b) => b.threat - a.threat).slice(0, 2);
      const screen = byThreat[0];
      after(add(screen, budget * 0.08, { gapMul: 0.6 }), true);
      top.forEach((e, k) => after(add(e, (budget * 0.92) / top.length, { gapMul: 0.9, min: 2 }), k === 0));
      break;
    }
    case 'stealth': {
      const hid = pool.filter((e) => e.stealth);
      const cover = pick(others(hid), 1);
      mix(cover, budget * 0.3, { overlap: false });
      hid.forEach((e) => after(add(e, (budget * 0.7) / hid.length, { gapMul: 0.75 }), true));
      break;
    }
    case 'air': {
      const fly = pool.filter((e) => e.flying);
      mix(pick(others(fly), 1), budget * 0.3);
      fly.forEach((e) => after(add(e, (budget * 0.7) / fly.length, { gapMul: 0.8 }), true));
      break;
    }
    case 'rush': {
      const quick = pool.filter(fast).sort((a, b) => b.speed - a.speed).slice(0, 2);
      mix(quick, budget, { gapMul: 0.55, overlap: true });
      break;
    }
    case 'armor': {
      const arm = pool.filter((e) => (e.armor || 0) >= 0.3);
      mix(pick(others(arm), 1), budget * 0.25);
      mix(pick(arm, 2), budget * 0.75, { gapMul: 0.8 });
      break;
    }
    case 'escort': {
      const sup = pool.filter(support);
      const tanks = pool.filter((e) => e.threat >= 4 && !support(e)).sort((a, b) => b.threat - a.threat).slice(0, 2);
      mix(pick(others([...sup, ...tanks]), 1), budget * 0.15);
      const start = delay;
      if (tanks.length) add(tanks[0], budget * 0.5, { delay: start });
      // the supports walk inside the tank column
      sup.slice(0, 2).forEach((e, k) => add(e, (budget * 0.35) / Math.min(2, sup.length), { delay: start + 0.6 + k * 0.8, gapMul: 1.5 }));
      break;
    }
    case 'splitter': {
      const spl = pool.filter((e) => e.split);
      mix(pick(others(spl), 1), budget * 0.25);
      spl.forEach((e) => after(add(e, (budget * 0.75) / spl.length, { gapMul: 0.85 }), true));
      break;
    }
    case 'crescendo': {
      const chosen = pick(pool, Math.min(3, pool.length)).sort((a, b) => a.threat - b.threat);
      const steps = [[0.2, 1.4], [0.3, 0.9], [0.5, 0.5]];
      steps.forEach(([share, gm], k) => {
        const e = chosen[Math.min(k, chosen.length - 1)];
        const d = add(e, budget * share, { gapMul: gm });
        delay += d * 0.8 + 0.5;
      });
      break;
    }
    case 'pincer': {
      const lanes = pick(pool, Math.min(pool.length, ctx.pathCount));
      for (let p = 0; p < ctx.pathCount; p++) add(lanes[p % lanes.length], budget / ctx.pathCount, { path: p, delay: 0.5, gapMul: 0.8 });
      break;
    }
    case 'reprise': {
      const M = ENEMIES[dec.feature];
      title = `Miniboss Return: ${dec.count}× ${M.name}`;
      standardMix(budget);
      for (let k = 0; k < dec.count; k++) {
        groups.push({ unit: M.id, count: 1, gap: 1, delay: 2 + k * 3.2, path: ctx.pathCount > 1 ? k % ctx.pathCount : 0, hpMul: dec.mul || 1, reprise: true, rewardMul: 0.35 });
      }
      break;
    }
    case 'spotlight': {
      // a short, sharp test of the enemy that just debuted
      const F = ENEMIES[dec.feature];
      title = `Spotlight: ${F.name}`;
      add(F, budget * (F.threat >= 6 ? 0.7 : 1), { gapMul: F.threat >= 6 ? 0.8 : 0.55, max: 90 });
      break;
    }
    case 'breather': {
      const easy = byThreat.slice(0, Math.min(3, byThreat.length));
      mix(pick(easy, Math.min(2, easy.length)), budget, { gapMul: 1.2, overlap: false });
      break;
    }
    case 'special':
    case 'standard':
    default:
      standardMix(budget);
      break;
  }
  if (!groups.length && pool.length) add(pool[0], budget);
  const calm = dec.arch === 'breather';
  const seasoned = (e) => ctx.unlockOf(e) <= w - 3;

  // ---- 1.7 late-game layers: extra squads so air, hidden, tanks, supports and rushers stay live
  if (!calm && w >= 6) {
    const nLayers = Math.floor(I * prog * 3 + r() * Math.min(1, I * prog * 2));
    const kinds = [];
    if (pool.some((e) => e.flying && seasoned(e))) kinds.push('air');
    if (pool.some((e) => e.stealth && seasoned(e))) kinds.push('hidden');
    if (pool.some((e) => e.threat >= 4 && seasoned(e))) kinds.push('tank');
    if (pool.some((e) => support(e) && seasoned(e))) kinds.push('support');
    if (pool.some((e) => fast(e) && seasoned(e))) kinds.push('rush');
    kinds.push('veteran');
    const end = Math.max(delay, 4);
    for (let k = 0; k < nLayers && kinds.length; k++) {
      const kd = kinds[Math.floor(r() * kinds.length)];
      const list = pool.filter((e) => seasoned(e) && (kd === 'air' ? e.flying : kd === 'hidden' ? e.stealth : kd === 'tank' ? e.threat >= 4 : kd === 'support' ? support(e) : kd === 'rush' ? fast(e) : e.threat <= 3));
      const e = list.length ? list[Math.floor(r() * list.length)] : null;
      if (!e) continue;
      const at = [0.5, end * 0.45, end + 1.5][k % 3] + r() * 2;
      add(e, budget * (0.07 + 0.03 * I), { delay: at, gapMul: kd === 'rush' ? 0.5 : 0.8, mods: kd === 'veteran' ? MOD.HULK : 0 });
    }
  }

  // ---- 1.7 modifiers: older enemies get promoted (never the debut, the bosses or returning minibosses)
  const applied = new Set();
  {
    const cloakOk = pool.some((e) => e.stealth && ctx.unlockOf(e) <= w - 2);
    // back-loaded: a few promoted veterans early, lots of them late
    const chance = Math.min(0.75, 0.04 + 0.32 * I * Math.pow(prog, 1.5) + (I >= 1.8 ? 0.06 : 0)) * (calm ? 0.35 : 1);
    for (const g of groups) {
      if (g.special || g.reprise || g.noMod) continue;
      const e = ENEMIES[g.unit];
      const age = w - ctx.unlockOf(e);
      if (r() >= chance * (age >= 6 ? 1.3 : age <= 2 ? 0.3 : 1)) continue;
      const opts = [[MOD.HULK, 3], [MOD.QUICK, e.speed < 6.5 ? 2 : 0]];
      if (I >= 0.9) opts.push([MOD.REGEN, 1.2]);
      if (I >= 0.9 && cloakOk && !e.stealth) opts.push([MOD.CLOAK, 1.1]);
      const tot = opts.reduce((a, o) => a + o[1], 0);
      let v = r() * tot, m = MOD.HULK;
      for (const [bit, wt] of opts) if ((v -= wt) <= 0) { m = bit; break; }
      // the worst modes stack two late in the match
      if (I >= 1.4 && r() < 0.35 * I * prog * prog) m |= m === MOD.HULK ? (e.speed < 6.5 ? MOD.QUICK : MOD.REGEN) : MOD.HULK;
      const before = modCost(g.mods || 0);
      g.mods = (g.mods || 0) | m;
      g.count = Math.max(1, Math.round((g.count * before) / modCost(g.mods)));
      for (const mi of MOD_INFO) if (g.mods & mi.bit) applied.add(mi.name);
    }
    // Taunting (Hard and up): a couple of tough enemies near the front pull every tower onto themselves
    if (I >= 1.4 && prog >= 0.45 && !calm && r() < 0.15 + 0.2 * I * prog) {
      const tanks = pool.filter((e) => e.threat >= 3 && seasoned(e) && !e.flying);
      if (tanks.length) {
        const e = tanks[Math.floor(r() * tanks.length)];
        const n = 1 + (r() < I * prog * 0.5 ? 1 : 0);
        groups.push({ unit: e.id, count: n, gap: 1.6, delay: 1 + r() * 3, path: -1, mods: MOD.TAUNT | (r() < 0.5 * prog ? MOD.HULK : 0) });
        total += n;
        applied.add('Taunting');
      }
    }
  }

  // ---- 1.7 rhythms: two groups interleave in alternating bursts instead of arriving one after the other
  if (!calm && dec.arch !== 'spotlight' && dec.arch !== 'pincer' && r() < Math.min(0.8, 0.2 + 0.25 * I + 0.2 * prog)) {
    const cand = groups.filter((g) => !g.special && !g.reprise && g.count >= 4 && g.path === -1);
    if (cand.length >= 2) {
      const A = cand[0], B = cand.slice(1).sort((a, b) => Math.abs(ENEMIES[b.unit].speed - ENEMIES[A.unit].speed) - Math.abs(ENEMIES[a.unit].speed - ENEMIES[A.unit].speed))[0];
      const k = Math.max(2, Math.min(5, Math.floor(Math.min(A.count, B.count) / 2)));
      groups.splice(groups.indexOf(A), 1);
      groups.splice(groups.indexOf(B), 1);
      let t = Math.min(A.delay, B.delay);
      for (let c = 0; c < k; c++) {
        for (const G of [A, B]) {
          const n = Math.round((G.count * (c + 1)) / k) - Math.round((G.count * c) / k);
          if (n <= 0) continue;
          groups.push({ ...G, count: n, delay: t });
          t += n * G.gap + 0.45;
        }
      }
    }
  }
  if (applied.size) {
    const names = [...applied];
    const tag = names.slice(0, 2).join(', ') + (names.length > 2 ? ` +${names.length - 2}` : '');
    title = title ? `${title} · ${tag}` : `${tag} enemies`;
  }
  if (dec.guest) {
    const G = ENEMIES[dec.guest.id];
    title = title ? `${title} + ${dec.guest.count}× ${G.name}` : `${dec.guest.count}× ${G.name} return`;
    for (let k = 0; k < dec.guest.count; k++) groups.push({ unit: G.id, count: 1, gap: 1, delay: 1.5 + k * 2.6, path: ctx.pathCount > 1 ? (k + 1) % ctx.pathCount : 0, hpMul: dec.guest.mul || 1, reprise: true, rewardMul: 0.35 });
  }
  if (sp.special && sp.special.length) {
    const sd = kind === 'boss' ? delay + 3 : delay * 0.6 + 2;
    sp.special.forEach((id, k) => groups.push({ unit: id, count: 1, gap: 1, delay: sd + k * 4, path: ctx.pathCount > 1 ? k % ctx.pathCount : 0, hpMul: sp.specialMul || 1, special: true }));
  }
  return { groups, kind, arch: kind === 'normal' ? dec.arch : kind, title: kind === 'normal' || dec.guest || applied.size ? title : null, color };
}

// For tools and tests: the role of every wave of a match.
export function wavePlan(ctx, upTo) {
  return plan(ctx, upTo).list.slice(1, upTo + 1).map((d) => d.arch + (d.feature ? ':' + d.feature : '') + (d.count ? 'x' + d.count : ''));
}
