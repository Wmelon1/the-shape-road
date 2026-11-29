// Tower value report: effective DPS per dollar invested at base, mid and max level.
// "Effective" DPS multiplies raw DPS by how many enemies each attack realistically hits.
import { TOWERS, towerStats, towerDpsTotal as towerDps, totalInvested } from '../src/data/towers.js';

const AREA = (def, s) => {
  switch (def.kind) {
    case 'splash': case 'mortar': case 'meteor': case 'missile': case 'charge': case 'cryo': case 'potion': case 'strike':
      return 1 + (s.splash || 0) * 0.45;
    case 'flak': return 1 + (s.splash || 0) * 0.3;
    case 'frost': case 'slam': case 'pulse': case 'gravity': return 1 + (s.range || 0) * 0.25;
    case 'cone': case 'cleave': return 1 + ((s.arc || 80) / 90) * ((s.range || 6) / 5);
    case 'sweep': return 1.6 + (s.width || 1) * 0.6;
    case 'rail': case 'arrow': case 'harpoon': return 1 + ((s.pierce || 1) - 1) * 0.35;
    case 'beam': return (1 + (s.ramp || 1)) / 2; // average ramp
    case 'melee': return 1;
    default: return 1;
  }
};
const UTIL = (s) => ['slow', 'stun', 'freeze', 'push', 'hold', 'pin', 'reveal', 'strip', 'shatter', 'bDetect'].filter((k) => s[k]).join(',');

const rows = [];
for (const def of TOWERS) {
  if (def.cat === 'support') continue;
  const max = def.ups.length, mid = Math.ceil(max / 2);
  const v = (L) => {
    const s = towerStats(def, L);
    const d = towerDps(def, L) || 0;
    const e = d * AREA(def, s);
    return { dps: d, e, inv: totalInvested(def, L), per: (e / totalInvested(def, L)) * 100 };
  };
  const a = v(0), b = v(mid), c = v(max);
  rows.push({ id: def.id, cost: def.cost, price: def.price, util: UTIL(towerStats(def, max)), b0: a.per, bm: b.per, bx: c.per, e0: a.e, ex: c.e, inv: c.inv });
}
rows.sort((x, y) => y.bx - x.bx);
console.log('id          cost price  eDPS@0  eDPS@max  value@0 value@mid value@max  invested  utility');
for (const r of rows) console.log(r.id.padEnd(11), String(r.cost).padStart(4), String(r.price).padStart(5), r.e0.toFixed(0).padStart(7), r.ex.toFixed(0).padStart(9), r.b0.toFixed(1).padStart(8), r.bm.toFixed(1).padStart(9), r.bx.toFixed(1).padStart(9), String(r.inv).padStart(9), ' ' + r.util);
const med = (k) => { const v = rows.map((r) => r[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)].toFixed(1); };
console.log('median value: base', med('b0'), ' mid', med('bm'), ' max', med('bx'));
