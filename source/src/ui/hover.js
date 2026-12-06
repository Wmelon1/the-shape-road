// Local hover inspection (v1.2): hovering an enemy or tower in a match highlights it with a glowing
// rim and shows a live data card beside the cursor. Purely client-side - never sent over LAN.
import * as THREE from 'three';
import { MOD_INFO } from '../data/mods.js';
import { h, clear, fmt, hex } from './dom.js';
import { TIME } from '../engine/materials.js';
import { TOWER_MAP, CATS, towerDps, dpsNote, towerDetection, detectionGains } from '../data/towers.js';
import { ENEMIES, MODE_THEMES } from '../data/enemies.js';
import { towerIcon, enemyIcon } from './icons.js';
import { detectRow } from './hud.js';

const TARGET_LABEL = { first: 'First', last: 'Last', strong: 'Strongest', weak: 'Weakest', close: 'Closest' };
const ABILITY_LABEL = {
  stomp: 'Ground slam: stuns nearby towers',
  summon: 'Summons minions (only while under attack)',
  snipe: 'Hurls a projectile that stuns a tower',
  shieldUp: 'Raises a damage shield',
  warcry: 'War cry: speeds up nearby enemies',
  curse: 'Curse: slows tower fire rate',
  harden: 'Hardens: takes far less damage briefly',
  meteorRain: 'Meteor rain: stuns random towers',
};

// Additive fresnel rim used as the hover highlight (one material per colour).
const hlCache = new Map();
function hlMaterial(color) {
  let m = hlCache.get(color);
  if (m) return m;
  m = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color(color) }, uTime: TIME },
    vertexShader: `varying vec3 vN; varying vec3 vV;
      void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 color; uniform float uTime; varying vec3 vN; varying vec3 vV;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); float p = 0.8 + 0.2 * sin(uTime * 7.0);
        gl_FragColor = vec4(color * (0.18 + f * 2.2) * p, 1.0); }`,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  hlCache.set(color, m);
  return m;
}

const _v = new THREE.Vector3();
const _o = { x: 0, y: 0, z: 0 };

export class HoverInfo {
  constructor(app) {
    this.app = app;
    this.el = h('div.hovertip');
    document.getElementById('ui').appendChild(this.el);
    this.target = null; // { kind: 'enemy'|'tower', obj }
    this.hl = null; // { view, meshes: [] }
    this.ring = null;
    this._key = '';
    this._t = 0;
  }

  // ------------------------------------------------------------------ picking (screen space)
  _pick() {
    const a = this.app, m = a.match, cam = a.camera, eng = a.engine;
    const mx = a.mouse.x, my = a.mouse.y;
    const pxPerUnit = (d) => eng.height / (2 * d * Math.tan((cam.fov * Math.PI) / 360));
    let best = null, bs = 1;
    const test = (kind, obj, x, y, z, rad) => {
      _v.set(x, y, z);
      eng.worldToScreen(_v, cam, _o);
      if (_o.z > 1) return;
      const r = Math.max(14, rad * pxPerUnit(cam.position.distanceTo(_v)));
      const s = Math.hypot(_o.x - mx, _o.y - my) / r;
      if (s < bs) { bs = s; best = { kind, obj }; }
    };
    for (const e of m.enemies) {
      if (!e.alive || !e.view) continue;
      test('enemy', e, e.pos.x, e.hitY(), e.pos.z, 0.75 * e.size + 0.25);
    }
    for (const t of m.towers) {
      const y = m.world.height(t.x, t.z) + 1.3;
      test('tower', t, t.x, y, t.z, t.def.r * 1.25 + 0.3);
    }
    return best;
  }

  // ------------------------------------------------------------------ highlight
  _clearHighlight() {
    if (this.hl) for (const o of this.hl.meshes) o.parent && o.parent.remove(o);
    this.hl = null;
    if (this.ring) this.ring.visible = false;
  }

  _highlight(view, color) {
    if (this.hl && this.hl.view === view) return;
    this._clearHighlight();
    const mat = hlMaterial(color);
    const list = [];
    view.traverse((o) => { if (o.isMesh && !o.userData.hl && o.material && o.material.blending !== THREE.AdditiveBlending && !(o.material.transparent && o.material.opacity < 0.5)) list.push(o); });
    const meshes = [];
    for (const o of list) {
      const hm = new THREE.Mesh(o.geometry, mat);
      hm.userData.hl = true;
      hm.raycast = () => {};
      hm.renderOrder = 5;
      o.add(hm);
      meshes.push(hm);
    }
    this.hl = { view, meshes };
  }

  _ensureRing() {
    if (this.ring) return this.ring;
    const g = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
    g.rotation.x = -Math.PI / 2;
    this.ring = g;
    return g;
  }

  // ------------------------------------------------------------------ per frame
  update(dt) {
    const a = this.app, m = a.match;
    const allowed = m && m.live && a.view === 'match' && !a.screenEl && a.mouse.onCanvas && !a.placing && !document.querySelector('.modal-wrap');
    const pick = allowed ? this._pick() : null;
    if (!pick) {
      if (this.target) this.hide();
      return;
    }
    const changed = !this.target || this.target.obj !== pick.obj;
    this.target = pick;
    const { kind, obj } = pick;
    const view = obj.view;
    if (!view) return this.hide();
    const mine = kind === 'tower' && obj.owner === a.localId;
    const col = kind === 'enemy' ? 0xff5a4a : mine ? 0x7fe8ff : 0xffd27a;
    this._highlight(view, col);
    // ground ring
    const ring = this._ensureRing();
    if (ring.parent !== m.root) m.root.add(ring);
    ring.visible = true;
    ring.material.color.setHex(col);
    const rr = kind === 'enemy' ? 0.9 * obj.size + 0.3 : obj.def.r * 1.35;
    ring.scale.setScalar(rr * (1 + Math.sin(performance.now() / 160) * 0.04));
    if (kind === 'enemy') ring.position.set(obj.pos.x, (obj.flying ? 0 : obj.pos.y) + 0.12, obj.pos.z);
    else ring.position.set(obj.x, m.world.height(obj.x, obj.z) + 0.5, obj.z);
    // content (refreshed a few times a second)
    this._t -= dt;
    if (changed || this._t <= 0) {
      this._t = 0.12;
      const key = this._contentKey(pick);
      if (changed || key !== this._key) {
        this._key = key;
        clear(this.el);
        this.el.append(kind === 'enemy' ? this._enemyCard(obj) : this._towerCard(obj));
        this.el.className = 'hovertip show ' + kind;
      }
    }
    this._place();
  }

  _place() {
    const a = this.app, el = this.el;
    const w = el.offsetWidth, hh = el.offsetHeight;
    let x = a.mouse.x + 22, y = a.mouse.y + 18;
    if (x + w > window.innerWidth - 10) x = a.mouse.x - w - 18;
    if (y + hh > window.innerHeight - 10) y = Math.max(10, window.innerHeight - hh - 10);
    el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  hide() {
    this.target = null;
    this._key = '';
    this._clearHighlight();
    this.el.className = 'hovertip';
  }

  dispose() {
    this.hide();
    if (this.ring && this.ring.parent) this.ring.parent.remove(this.ring);
    this.el.remove();
  }

  _contentKey({ kind, obj }) {
    if (kind === 'enemy') return [obj.id, Math.ceil(obj.hp), Math.ceil(obj.shield), obj.phase, obj.stunT > 0, obj.burnT > 0, obj.slowMul.toFixed(2), obj.shatter, obj.strip, obj.revealT > 0, obj.hardenT > 0, obj.warcryT > 0].join('|');
    const cash = this.app.match.cash[this.app.localId] ?? 0;
    return [obj.id, obj.level, obj.kills, Math.floor(obj.damageDealt / 50), obj.targetMode, obj.buff.rate, obj.buff.dmg, obj.buff.range, obj.buff.detect, obj.stunT > 0, obj.curseT > 0, Math.floor(cash / 25)].join('|');
  }

  // ------------------------------------------------------------------ cards
  _enemyCard(e) {
    const d = e.def;
    const theme = MODE_THEMES[d.mode] || { name: 'Unknown', color: '#fff' };
    const tag = e.boss ? h('span.ht-badge.boss', 'FINAL BOSS') : e.mini ? h('span.ht-badge.mini', 'MINIBOSS') : null;
    const hpPct = Math.max(0, e.hp / e.maxHp);
    const bars = h('div.ht-bars',
      h('div.ht-bar.hp', h('i', { style: { width: (hpPct * 100).toFixed(1) + '%' } }), h('span', `${fmt(Math.max(0, e.hp))} / ${fmt(e.maxHp)}`)),
      e.maxShield > 0 && e.shield > 0 ? h('div.ht-bar.sh', h('i', { style: { width: ((e.shield / e.maxShield) * 100).toFixed(1) + '%' } }), h('span', `Shield ${fmt(e.shield)}`)) : null);
    const armor = Math.max(0, e.armor * (1 - e.strip));
    const spd = e.speedNow();
    const stats = h('div.ht-grid',
      h('div', h('span', 'Armor'), h('b', Math.round(armor * 100) + '%')),
      h('div', h('span', 'Speed'), h('b', spd.toFixed(1)), e.slowMul < 0.99 ? h('small.cold', ` -${Math.round((1 - e.slowMul) * 100)}%`) : null),
      h('div', h('span', 'Bounty'), h('b', '$' + e.reward)),
      h('div', h('span', 'Leak'), h('b', d.dmg >= 999 ? 'Game over' : `-${d.dmg} ♥`)));
    const traits = [];
    if (e.flying) traits.push(['Flying', 'air', 'Needs towers that hit flying']);
    if (e.stealth) traits.push([e.revealT > 0 ? 'Hidden (revealed)' : 'Hidden', 'hid', 'Needs Hidden detection']);
    for (const mi of MOD_INFO) if ((e.mods || 0) & mi.bit) traits.push([mi.name, mi.cls, mi.desc]);
    if (d.regen) traits.push(['Regenerates', 'good', '']);
    if (d.heal) traits.push(['Heals allies', 'good', '']);
    if (d.shieldAura) traits.push(['Shields allies', 'good', '']);
    if (d.speedAura) traits.push(['Speeds allies', 'bad', '']);
    if (d.charge) traits.push(['Charges', 'bad', '']);
    if (d.split) traits.push([`Splits into ${d.split.count} ${ENEMIES[d.split.unit]?.name || ''}`, 'bad', '']);
    if (d.summon) traits.push([`Summons ${ENEMIES[d.summon.unit]?.name || ''}`, 'bad', '']);
    if (e.slowImmune) traits.push(['Slow immune', 'bad', '']);
    const status = [];
    if (e.stunT > 0 || e.holdT > 0) status.push('Stunned');
    if (e.burnT > 0) status.push('Burning');
    if (e.slowMul < 0.99) status.push('Slowed');
    if (e.shatter > 1) status.push(`Takes +${Math.round((e.shatter - 1) * 100)}% damage`);
    if (e.strip > 0) status.push('Armor broken');
    if (e.hardenT > 0) status.push('Hardened');
    if (e.warcryT > 0) status.push('Enraged by war cry');
    if (e.phase === 2) status.push('PHASE 2');
    const abil = (e.abilities || []).map((x) => ABILITY_LABEL[x.type]).filter(Boolean);
    return h('div.ht-card',
      h('div.ht-head', h('img', { src: enemyIcon(d.id) }), h('div', h('div.ht-name', d.name), h('div.ht-sub', { style: { color: theme.color } }, theme.name)), tag),
      bars,
      stats,
      traits.length ? h('div.ht-chips', traits.map(([t, c, tip]) => h('i.chip.' + c, { title: tip }, t))) : null,
      status.length ? h('div.ht-status', status.map((s) => h('span', s))) : null,
      abil.length ? h('ul.ht-abil', abil.map((x) => h('li', x))) : null,
      !abil.length ? h('div.ht-desc', d.desc) : null);
  }

  _towerCard(t) {
    const a = this.app, m = a.match, def = t.def;
    const owner = m.player(t.owner);
    const mine = t.owner === a.localId;
    const dps = towerDps(def, t.level, { dmg: t.buff.dmg, rate: t.buff.rate * (m.rateMul || 1) });
    const det = towerDetection(def, t.level, !!t.buff.detect);
    const grid = [];
    if (dps !== null) grid.push(h('div', { title: dpsNote(def, t.level) || 'Damage per second to one enemy' }, h('span', 'DPS'), h('b.dps', dps >= 100 ? fmt(dps) : dps.toFixed(1))));
    if (t.st.range) grid.push(h('div', h('span', 'Range'), h('b', t.range.toFixed(1))));
    if (det.attacks && !['frost', 'slam', 'trap', 'wall'].includes(def.kind)) grid.push(h('div', h('span', 'Target'), h('b', TARGET_LABEL[t.targetMode] || t.targetMode)));
    grid.push(h('div', h('span', 'Kills'), h('b', fmt(t.kills))));
    if (t.damageDealt > 0) grid.push(h('div', h('span', 'Damage'), h('b', fmt(t.damageDealt))));
    const buffs = [];
    if (t.buff.rate > 1) buffs.push(`+${Math.round((t.buff.rate - 1) * 100)}% rate`);
    if (t.buff.dmg > 1) buffs.push(`+${Math.round((t.buff.dmg - 1) * 100)}% dmg`);
    if (t.buff.range > 1) buffs.push(`+${Math.round((t.buff.range - 1) * 100)}% range`);
    if (t.buff.detect && !t.st.detect) buffs.push('Hidden detection');
    const status = [];
    if (t.stunT > 0) status.push('Stunned');
    if (t.curseT > 0) status.push('Cursed (slower)');
    let next = null;
    if (t.level < t.maxLevel) {
      const up = def.ups[t.level];
      const cost = m.upgradeCost(t);
      const can = mine && (m.cash[a.localId] ?? 0) >= cost;
      const gains = detectionGains(def, t.level);
      const dNext = towerDps(def, t.level + 1, { dmg: t.buff.dmg, rate: t.buff.rate * (m.rateMul || 1) });
      next = h('div.ht-next',
        h('div', h('span', `Next: ${up.name}`), h('b' + (can ? '.ok' : '.no'), '$' + fmt(cost))),
        dps !== null && dNext !== null && dNext !== dps ? h('small', `DPS ${dps >= 100 ? fmt(dps) : dps.toFixed(1)} → ${dNext >= 100 ? fmt(dNext) : dNext.toFixed(1)}`) : null,
        gains.length ? h('small.gain', '👁 Gains: ' + gains.join(', ')) : null);
    } else next = h('div.ht-next.max', '★ Max level');
    const pips = h('div.pips', Array.from({ length: t.maxLevel }, (_, i) => h('i' + (i < t.level ? '.on' : ''))));
    return h('div.ht-card',
      h('div.ht-head', h('img', { src: towerIcon(def.id, 0) }),
        h('div', h('div.ht-name', def.name), h('div.ht-sub', h('span', { style: { color: CATS[def.cat].color } }, CATS[def.cat].name), ' · ', h('span', { style: { color: hex(owner ? owner.color : 0xffffff) } }, mine ? 'Yours' : owner ? owner.name : '')), pips),
        h('span.ht-lv', `Lv ${t.level}/${t.maxLevel}`)),
      h('div.ht-grid', grid),
      detectRow(def, t.level, !!t.buff.detect),
      buffs.length ? h('div.ht-buffs', '✦ ' + buffs.join(' · ')) : null,
      status.length ? h('div.ht-status', status.map((s) => h('span', s))) : null,
      next,
      mine && a.selected !== t ? h('div.ht-hint', 'Click to open the upgrade menu') : null);
  }
}
