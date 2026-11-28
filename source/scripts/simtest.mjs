// Headless balance bot: node scripts/simtest.mjs <mode[,mode]> <map> <tower,tower,...> [maxWave]
import * as THREE from 'three';
import { Match } from '../src/game/match.js';
import { TOWER_MAP } from '../src/data/towers.js';
import { BOUNDS } from '../src/data/maps.js';

globalThis.performance = globalThis.performance || { now: () => Date.now() };

const modes = (process.argv[2] || 'easy').split(',');
const mapId = process.argv[3] || 'meadow';
const loadout = (process.argv[4] || 'pellet,cannon,frost,golem,mill,drum').split(',');
const maxWave = +(process.argv[5] || 999);
const verbose = process.argv.includes('-v');

function run(modeId) {
  const scene = new THREE.Scene();
  const m = new Match({ scene, headless: true, mapId, modeId, players: [{ id: 1, name: 'bot', color: 0xffffff, loadout }], localId: 1, isHost: true, seed: 12345 });
  const pid = 1;
  const leaks = {};
  const origLeak = m.leak.bind(m);
  m.leak = (e) => { leaks[e.def.id] = (leaks[e.def.id] || 0) + 1; if (e.boss || e.mini) console.log(`   ${e.def.id} leaked at wave ${m.wave} with ${Math.round(e.hp)}/${Math.round(e.maxHp)} hp (${Math.round((100 * e.hp) / e.maxHp)}%)`); origLeak(e); };
  if (verbose) console.log('path lengths', m.paths.map((p) => p.length.toFixed(0)).join(','));
  // candidate spots with coverage score per range
  const spots = [];
  for (let x = BOUNDS.minX + 1; x <= BOUNDS.maxX - 1; x += 1.5) for (let z = BOUNDS.minZ + 1; z <= BOUNDS.maxZ - 1; z += 1.5) spots.push({ x, z });
  const cover = (x, z, r) => {
    let n = 0;
    for (const p of m.paths) for (let i = 0; i < p.pts.length; i += 2) if (Math.hypot(p.pts[i].x - x, p.pts[i].z - z) <= r) n++;
    return n;
  };
  const dmgTowers = loadout.filter((id) => !['income', 'buff', 'interest', 'heal', 'bounty'].includes(TOWER_MAP[id].kind));
  const supTowers = loadout.filter((id) => ['buff'].includes(TOWER_MAP[id].kind));
  const econ = loadout.find((id) => TOWER_MAP[id].kind === 'income');
  let rr = 0;
  const bestSpot = (id) => {
    const def = TOWER_MAP[id];
    const r = def.base.range || 8;
    let best = null, bs = -1;
    for (const s of spots) {
      if (!m.canPlace(id, s.x, s.z, pid).ok) continue;
      let sc;
      if (def.kind === 'income' || def.kind === 'interest') sc = -cover(s.x, s.z, 6) + Math.random();
      else if (def.kind === 'buff') sc = m.towers.filter((t) => Math.hypot(t.x - s.x, t.z - s.z) <= r && t.st.dmg).length * 10 + cover(s.x, s.z, 8) * 0.1;
      else sc = cover(s.x, s.z, Math.min(r, 16)) + Math.random() * 0.5;
      if (sc > bs) { bs = sc; best = s; }
    }
    return best;
  };
  let t = 0, lastAct = 0;
  const dt = 1 / 30;
  m.action(pid, { a: 'start' });
  let lastWave = 0;
  while (!m.over && m.wave <= maxWave && t < 60 * 90) {
    m.update(dt);
    t += dt;
    if (t - lastAct > 0.5) {
      lastAct = t;
      const cash = m.cash[pid];
      const N = m.mode.waves === Infinity ? 60 : m.mode.waves;
      const econInv = m.towers.filter((x) => x.def.kind === 'income' || x.def.kind === 'interest').reduce((a, x) => a + x.invested, 0);
      const dmgT = m.towers.filter((x) => x.st.dmg || x.def.kind === 'trap' || x.def.kind === 'wall');
      const dmgInv = dmgT.reduce((a, x) => a + x.invested, 0);
      const econOk = m.wave < N * 0.55 && econInv < dmgInv * 0.45 && dmgT.length >= 3;
      if (econ && econOk) {
        const mills = m.towers.filter((x) => x.def.kind === 'income');
        const up = mills.filter((x) => x.level < x.maxLevel).sort((a, b) => a.level - b.level)[0];
        if (mills.length < 4 && cash >= m.costOf(econ)) {
          const s = bestSpot(econ);
          if (s) { m.action(pid, { a: 'place', type: econ, x: s.x, z: s.z }); continue; }
        } else if (up && cash >= m.upgradeCost(up)) { m.action(pid, { a: 'upgrade', id: up.id }); continue; }
      }
      // stealth insurance: make sure some detection exists once hidden enemies can appear
      const detectors = m.towers.filter((x) => x.detect || x.st.reveal);
      if (m.wave >= 10 && !detectors.length) {
        const p = m.towers.find((x) => x.def.id === 'pellet' && x.level < 2) || m.towers.find((x) => x.def.id === 'flak' && x.level < 2);
        if (p && cash >= m.upgradeCost(p)) { m.action(pid, { a: 'upgrade', id: p.id }); continue; }
        const eye = loadout.find((id) => id === 'eye');
        if (eye && cash >= m.costOf(eye)) { const s = bestSpot(eye); if (s) { m.action(pid, { a: 'place', type: eye, x: s.x, z: s.z }); continue; } }
      }
      const ups = dmgT.filter((x) => x.level < x.maxLevel).map((x) => ({ x, c: m.upgradeCost(x), sc: (x._cov ??= cover(x.x, x.z, Math.min(x.range, 16))) / (1 + x.level * 0.35) }));
      ups.sort((a, b) => b.sc / b.c - a.sc / a.c);
      const wantNew = dmgT.length < 4 || (dmgT.length < 12 && Math.random() < 0.35);
      if (wantNew) {
        const nSup = m.towers.filter((x) => x.def.kind === 'buff').length;
        let id = supTowers.length && nSup < Math.floor(dmgT.length / 4) ? supTowers[rr % supTowers.length] : dmgTowers[rr % dmgTowers.length];
        if (cash >= m.costOf(id)) {
          const s = bestSpot(id);
          if (s) { m.action(pid, { a: 'place', type: id, x: s.x, z: s.z }); rr++; }
        }
      } else if (ups.length && cash >= ups[0].c) m.action(pid, { a: 'upgrade', id: ups[0].x.id });
    }
    if (verbose && m.wave !== lastWave) {
      lastWave = m.wave;
      const inv = m.towers.reduce((a, x) => a + x.invested, 0);
      console.log(`  leaks so far ${JSON.stringify(leaks)}`);
      console.log(`  w${m.wave} lives ${Math.ceil(m.lives)} cash ${Math.round(m.cash[pid])} towers ${m.towers.length} invested ${inv} enemies ${m.enemies.length} t=${t.toFixed(0)}s`);
    }
  }
  const inv = m.towers.reduce((a, x) => a + x.invested, 0);
  const byType = {};
  for (const x of m.towers) { const k = x.def.id; byType[k] = byType[k] || { n: 0, dmg: 0, inv: 0, lv: [] }; byType[k].n++; byType[k].dmg += x.damageDealt; byType[k].inv += x.invested; byType[k].lv.push(x.level); }
  if (verbose) for (const [k, v] of Object.entries(byType)) console.log(`   ${k.padEnd(10)} n=${v.n} lv=[${v.lv}] inv=${v.inv} dmg=${Math.round(v.dmg)} dmg/$=${(v.dmg / v.inv).toFixed(1)}`);
  if (verbose) console.log('   leaks', JSON.stringify(leaks));
  console.log(`${modeId.padEnd(8)} ${mapId}: ${m.result || 'timeout'} at wave ${m.wave}/${m.mode.waves}, lives ${Math.ceil(m.lives)}/${m.maxLives}, towers ${m.towers.length}, invested $${inv}, sim ${(t / 60).toFixed(1)}min, kills ${m.stats.kills}`);
  return m;
}

for (const md of modes) run(md);
