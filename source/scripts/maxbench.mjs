// Max-level throughput bench: one maxed copy of each tower, endless lives, hard waves 1..N. Prints damage dealt and damage per $.
import * as THREE from 'three';
import { Match } from '../src/game/match.js';
import { TOWERS, totalInvested } from '../src/data/towers.js';
import { BOUNDS } from '../src/data/maps.js';
globalThis.performance = globalThis.performance || { now: () => Date.now() };
const N = +(process.argv[2] || 25);
const only = process.argv[3] ? process.argv[3].split(',') : null;
const out = [];
for (const def of TOWERS) {
  if (def.cat === 'support' || (only && !only.includes(def.id))) continue;
  const m = new Match({ scene: new THREE.Scene(), headless: true, mapId: 'meadow', modeId: 'hard', players: [{ id: 1, name: 'b', color: 0xffffff, loadout: [def.id] }], localId: 1, isHost: true, seed: 99 });
  m.cash[1] = 1e9;
  let best = null, bs = -1;
  const r = Math.min(def.base.range || 8, 14);
  for (let x = BOUNDS.minX + 1; x <= BOUNDS.maxX - 1; x += 1.5) for (let z = BOUNDS.minZ + 1; z <= BOUNDS.maxZ - 1; z += 1.5) {
    if (!m.canPlace(def.id, x, z, 1).ok) continue;
    let n = 0; for (const p of m.paths) for (let i = 0; i < p.pts.length; i += 2) if (Math.hypot(p.pts[i].x - x, p.pts[i].z - z) <= r) n++;
    if (n > bs) { bs = n; best = { x, z }; }
  }
  m.action(1, { a: 'place', type: def.id, x: best.x, z: best.z });
  const t = m.towers[0];
  for (let k = 0; k < 8; k++) m.action(1, { a: 'upgrade', id: t.id });
  m.action(1, { a: 'start' });
  m.autoSkip = true;
  let time = 0;
  while (m.wave <= N && time < 60 * 120 && !m.over) { m.lives = 1e9; m.update(1 / 30); time += 1 / 30; }
  out.push({ id: def.id, cat: def.cat, lv: t.level, dmg: t.damageDealt, inv: totalInvested(def, t.level) });
}
out.sort((a, b) => b.dmg - a.dmg);
for (const o of out) console.log(o.id.padEnd(10), o.cat.padEnd(8), ('L' + o.lv).padEnd(3), String(Math.round(o.dmg / 1000) + 'k').padStart(7), ' dmg/$', (o.dmg / o.inv).toFixed(1));
