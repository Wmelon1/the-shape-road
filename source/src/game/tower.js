// Tower entity: targeting, all 25 attack behaviours, abilities, and cosmetic fire effects that
// run identically on the host and on LAN clients (driven by fire events).
import * as THREE from 'three';
import { TOWER_MAP, towerStats, totalInvested, visLevel } from '../data/towers.js';
import { buildTowerModel } from '../models/towers.js';
import { animate, modelColors, G, disposeOwned } from '../engine/model.js';
import { glow, toon } from '../engine/materials.js';
import { PATH_HALF } from '../data/maps.js';

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

export const TARGET_MODES = ['first', 'last', 'strong', 'weak', 'close'];
export const TARGET_LABEL = { first: 'First', last: 'Last', strong: 'Strongest', weak: 'Weakest', close: 'Closest' };

export class Tower {
  constructor(match, defId, owner, x, z, o = {}) {
    this.match = match;
    this.def = TOWER_MAP[defId];
    this.id = o.id ?? match.nid();
    this.owner = owner;
    this.skin = o.skin || null;
    this.x = x;
    this.z = z;
    this.pos = new THREE.Vector3(x, 0, z);
    this.level = o.level || 0;
    this.targetMode = o.targetMode || 'first';
    this.cd = 0.4;
    this.abilityCd = this.def.ability ? 8 : 0;
    this.stunT = 0;
    this.invested = o.invested ?? this.def.cost;
    this.kills = 0;
    this.damageDealt = 0;
    this.buff = { rate: 1, dmg: 1, range: 1, detect: false, discount: 0, cleanse: 0 };
    this.aim = [];
    this.aimIds = [];
    this.beamT = [0, 0];
    this.beamPrev = [null, null];
    this.traps = [];
    this.walls = [];
    this.pulses = 0;
    this.fire = 0;
    this.spin = 0;
    this.yaw = 0;
    this.popT = 0;
    this.dropT = o.instant ? 1 : 0;
    this.refresh();
    if (this.def.kind === 'trap' || this.def.kind === 'wall' || this.def.kind === 'tar') this._pathSpots();
    this.spinK = 0;
    this.lastFire = -99;
    if (match.visual) this.buildView(true);
  }

  refresh() {
    this.st = towerStats(this.def, this.level);
  }

  get maxLevel() {
    return this.def.ups.length;
  }

  get range() {
    return (this.st.range || 0) * this.buff.range * this.match.rangeMul;
  }

  get detect() {
    return !!(this.st.detect || this.buff.detect);
  }

  get dmg() {
    return (this.st.dmg || 0) * this.buff.dmg;
  }

  get abilityReady() {
    const a = this.def.ability;
    return a && this.level >= a.minLevel && this.abilityCd <= 0 && this.stunT <= 0;
  }

  get abilityMax() {
    return this.st.abilityCd || (this.def.ability ? this.def.ability.cd : 0);
  }

  // ---------------------------------------------------------------- view
  buildView(first) {
    const m = this.match;
    if (this.view) { m.towerGroup.remove(this.view); disposeOwned(this.view); }
    const v = buildTowerModel(this.def.id, this.level, { shadow: m.shadows, skin: this.skin || undefined });
    v.position.set(this.x, m.world.height(this.x, this.z), this.z);
    this.refs = v.userData.refs;
    this.view = v;
    this.colors = modelColors(v);
    // owner ring
    const owner = m.players.find((p) => p.id === this.owner);
    const ring = new THREE.Mesh(G.ring, glow(owner ? owner.color : 0xffffff, 1.4));
    ring.scale.setScalar(this.def.r * 2.5);
    ring.position.y = 0.08;
    v.add(ring);
    this.ownerRing = ring;
    v.userData.towerId = this.id;
    v.traverse((o) => (o.userData.towerId = this.id));
    m.towerGroup.add(v);
    if (!first) this.popT = 0.001;
    if (this.refs.yaw) this.refs.yaw.rotation.y = this.yaw;
  }

  muzzle(i = 0, out = _a) {
    const ms = this.refs && this.refs.muzzles;
    if (ms && ms.length) {
      ms[i % ms.length].getWorldPosition(out);
      return out;
    }
    return out.set(this.x, 1.6, this.z);
  }

  // ---------------------------------------------------------------- targeting
  _ok(e, s) {
    if (!e.targetable) return false;
    if (e.flying && !s.air) return false;
    if (e.stealth && !(this.detect || e.revealT > 0)) return false;
    return true;
  }

  targets(range, n = 1, min = 0) {
    const s = this.st;
    const r2 = range * range, m2 = min * min;
    const list = [];
    for (const e of this.match.enemies) {
      if (!this._ok(e, s)) continue;
      const dx = e.pos.x - this.x, dz = e.pos.z - this.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > r2 || d2 < m2) continue;
      e._d2 = d2;
      list.push(e);
    }
    if (list.length <= 1) return list;
    const mode = this.targetMode;
    const base =
      mode === 'last' ? (e) => -e.remaining : mode === 'strong' ? (e) => -(e.hp + e.shield) : mode === 'weak' ? (e) => e.hp + e.shield : mode === 'close' ? (e) => e._d2 : (e) => e.remaining;
    // 1.7: Taunting enemies pull every tower in range onto themselves, whatever its targeting
    const key = (e) => (e.taunt ? -1e12 : 0) + base(e);
    if (n === 1) {
      let best = list[0], bk = key(best);
      for (let i = 1; i < list.length; i++) {
        const k = key(list[i]);
        if (k < bk) { bk = k; best = list[i]; }
      }
      return [best];
    }
    list.sort((a, b) => key(a) - key(b));
    return list.slice(0, n);
  }

  _pathSpots() {
    this.spots = [];
    const r = this.st.range || 8;
    this.match.paths.forEach((p, pi) => {
      for (let i = 0; i < p.pts.length; i += 2) {
        const q = p.pts[i];
        const d = Math.hypot(q.x - this.x, q.z - this.z);
        if (d <= r && p.cum[i] > 6 && p.cum[i] < p.length - 5) this.spots.push({ x: q.x, z: q.z, path: pi, along: p.cum[i], d });
      }
    });
  }

  // ---------------------------------------------------------------- simulation (host)
  step(dt) {
    const m = this.match;
    if (this.abilityCd > 0) this.abilityCd -= dt;
    if (this.stunT > 0) {
      this.stunT -= dt;
      this.aim.length = 0;
      return;
    }
    const s = this.st;
    if (this.curseT > 0) this.curseT -= dt;
    const rate = this.buff.rate * m.rateMul * (this.curseT > 0 ? this.curseMul : 1);
    this.cd -= dt * rate;
    const k = this.def.kind;
    const fn = this['k_' + k];
    if (fn) fn.call(this, dt, s);
    this.aimIds = this.aim.map((e) => e.id);
  }

  _fired(payload) {
    payload.id = this.id;
    this.match.towerFired(this, payload);
  }

  k_bullet(dt, s) {
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const m = this.match;
    const d = [];
    T.forEach((e, i) => {
      const delay = this.muzzle(i, _b).distanceTo(e.pos) / s.pspd;
      d.push(+delay.toFixed(3));
      const dmg = this.dmg;
      m.later(delay, () => e.alive && e.damage(dmg, { ap: s.ap, src: this }));
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  k_flak(dt, s) {
    // anti-air first: flying enemies jump the queue, ground enemies fill any spare barrels
    const all = this.targets(this.range, 40);
    const T = [...all.filter((e) => e.flying), ...all.filter((e) => !e.flying)].slice(0, s.multi || 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const m = this.match;
    const d = [];
    T.forEach((e, i) => {
      const delay = this.muzzle(i, _b).distanceTo(e.pos) / s.pspd;
      d.push(+delay.toFixed(3));
      const dmg = this.dmg;
      m.later(delay, () => {
        const p = e.pos.clone();
        m.aoe(p, s.splash, dmg, { src: this, airMul: s.airMul, groundMul: s.groundMul, air: true, ground: true, center: e });
      });
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  k_splash(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const e = T[0], m = this.match;
    const delay = this.muzzle(0, _b).distanceTo(e.pos) / s.pspd + 0.1;
    const dmg = this.dmg;
    const last = e.pos.clone();
    m.later(delay, () => {
      const p = e.alive ? e.pos.clone() : last;
      m.aoe(p, s.splash, dmg, { src: this, ap: s.ap, stun: s.stun, burn: s.burn, ground: true, air: false });
    });
    this._fired({ t: [e.id], d: [+delay.toFixed(3)] });
  }

  k_burst(dt, s) {
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const m = this.match, dmg = this.dmg;
    const d = T.map((e) => {
      const delay = this.muzzle(0, _b).distanceTo(e.pos) / s.pspd + 0.05;
      m.later(delay, () => e.alive && e.damage(dmg, { ap: s.ap, src: this }));
      return +delay.toFixed(3);
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  k_beam(dt, s) {
    const n = s.multi || 1;
    const T = this.targets(this.range, n);
    this.aim = T;
    if (this.cd > 0) return;
    this.cd = s.cd;
    for (let i = 0; i < n; i++) {
      const e = T[i];
      if (!e) { this.beamT[i] = 0; this.beamPrev[i] = null; continue; }
      if (this.beamPrev[i] === e) this.beamT[i] += s.cd;
      else { this.beamT[i] = 0; this.beamPrev[i] = e; }
      const ramp = 1 + (s.ramp - 1) * Math.min(1, this.beamT[i] / (s.rampT || 3));
      e.damage(this.dmg * ramp, { ap: s.ap, src: this, num: Math.random() < 0.08 });
    }
  }

  k_rail(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const e = T[0];
    const dx = e.pos.x - this.x, dz = e.pos.z - this.z;
    const L = Math.hypot(dx, dz) || 1;
    const ux = dx / L, uz = dz / L;
    const reach = this.range + 2;
    const hits = [];
    for (const o of this.match.enemies) {
      if (!this._ok(o, s)) continue;
      const px = o.pos.x - this.x, pz = o.pos.z - this.z;
      const along = px * ux + pz * uz;
      if (along < 0 || along > reach) continue;
      const perp = Math.abs(px * uz - pz * ux);
      if (perp < 0.9 + o.size * 0.4) hits.push({ o, along });
    }
    hits.sort((a, b) => a.along - b.along);
    const used = hits.slice(0, s.pierce || 1);
    if (!used.some((h) => h.o === e)) used[used.length - 1] = { o: e, along: L };
    for (const h of used) h.o.damage(this.dmg, { ap: s.ap, src: this, num: true });
    const end = [this.x + ux * reach, e.hitY(), this.z + uz * reach];
    this._fired({ t: used.map((h) => h.o.id), p: [end.map((v) => +v.toFixed(2))] });
  }

  k_melee(dt, s) {
    if (this.cd > 0) {
      this.aim = this.targets(this.range, 1);
      return;
    }
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    for (const e of T) {
      e.damage(this.dmg, { ap: s.ap, src: this });
      if (s.burn) e.applyBurn(s.burn, 2, this);
    }
    this._fired({ t: T.map((e) => e.id) });
  }

  k_mortar(dt, s) {
    if (this.cd > 0) return;
    const n = s.multi || 1;
    const T = this.targets(this.range, n, s.minRange || 0);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    const m = this.match;
    const pts = [], d = [];
    T.forEach((e, i) => {
      const flight = 1.25 + i * 0.12;
      const pred = new THREE.Vector3();
      e.path.sample(e.dist + e.speedNow() * flight, pred, e.lane);
      pts.push([+pred.x.toFixed(2), 0, +pred.z.toFixed(2)]);
      d.push(flight);
      const dmg = this.dmg;
      m.later(flight, () => m.aoe(pred, s.splash, dmg, { src: this, stun: s.stun, burn: s.burn, ground: true, air: false }));
    });
    this._fired({ t: T.map((e) => e.id), p: pts, d });
  }

  k_chain(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const chain = [T[0]];
    const hit = new Set(chain);
    let cur = T[0];
    for (let i = 0; i < (s.chain || 0); i++) {
      let best = null, bd = (s.chainR || 6) ** 2;
      for (const o of this.match.enemies) {
        if (hit.has(o) || !this._ok(o, s)) continue;
        const d2 = o.pos.distanceToSquared(cur.pos);
        if (d2 < bd) { bd = d2; best = o; }
      }
      if (!best) break;
      chain.push(best);
      hit.add(best);
      cur = best;
    }
    chain.forEach((e, i) => {
      e.damage(this.dmg * Math.pow(0.88, i), { ap: s.ap, src: this });
      if (s.stun) e.applyStun(s.stun);
    });
    this._fired({ t: chain.map((e) => e.id) });
  }

  k_meteor(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, s.meteors || 1);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    this._meteors(T, this.dmg, s.splash, s.burn);
  }

  _meteors(T, dmg, splash, burn, isPoints) {
    const m = this.match;
    const pts = [], d = [];
    T.forEach((e, i) => {
      const flight = 0.9 + i * 0.18;
      const pred = new THREE.Vector3();
      if (isPoints) pred.copy(e);
      else e.path.sample(e.dist + e.speedNow() * flight, pred, e.lane);
      pts.push([+pred.x.toFixed(2), 0, +pred.z.toFixed(2)]);
      d.push(+flight.toFixed(2));
      m.later(flight, () => m.aoe(pred, splash, dmg, { src: this, burn, burnDur: 3, ground: true, air: true, shake: 0.2 }));
    });
    this._fired({ p: pts, d, n: isPoints ? 1 : 0 });
  }

  k_frost(dt, s) {
    const r2 = this.range * this.range;
    const inRange = [];
    for (const e of this.match.enemies) {
      if (!this._ok(e, s)) continue;
      const dx = e.pos.x - this.x, dz = e.pos.z - this.z;
      if (dx * dx + dz * dz <= r2) {
        e.applySlow(s.slow, 0.35);
        inRange.push(e);
      }
    }
    this.aim = inRange.slice(0, 1);
    if (this.cd > 0 || !inRange.length) return;
    this.cd = s.cd;
    this.pulses++;
    const freeze = s.freeze && this.pulses % 4 === 0;
    for (const e of inRange) {
      e.damage(this.dmg, { src: this, ap: 0.3 });
      if (s.shatter) e.applyShatter(s.shatter, 2);
      if (freeze && !e.boss) e.applyStun(s.freeze);
    }
    this._fired({ n: freeze ? 1 : 0 });
  }

  k_slam(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, 30).filter((e) => !e.flying);
    if (!T.length) return;
    this.cd = s.cd;
    for (const e of T) {
      e.damage(this.dmg, { ap: s.ap, src: this });
      e.applyStun(s.stun);
    }
    this._fired({ t: T.slice(0, 8).map((e) => e.id) });
  }

  k_eye(dt, s) {
    const r2 = this.range * this.range;
    if (s.reveal) {
      for (const e of this.match.enemies) {
        if (!e.stealth || !e.alive) continue;
        const dx = e.pos.x - this.x, dz = e.pos.z - this.z;
        if (dx * dx + dz * dz <= r2) e.revealT = 0.35;
      }
    }
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    for (const e of T) {
      e.damage(this.dmg, { src: this });
      if (s.shatter) e.applyShatter(s.shatter, 3);
    }
    this._fired({ t: T.map((e) => e.id) });
  }

  k_hex(dt, s) {
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    for (const e of T) {
      e.applyShatter(s.shatter, 4);
      e.applyStrip(s.strip, 4);
      e.damage(this.dmg, { src: this, shieldMul: s.shieldMul });
    }
    this._fired({ t: T.map((e) => e.id) });
  }

  k_gravity(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, s.multi || 8);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    for (const e of T) {
      const resist = Math.max(0.25, Math.pow(0.7, e.pushes));
      const k = e.boss ? 0.12 : e.mini ? 0.3 : 1;
      e.knock = { v: (-s.push * resist * k) / 0.45, t: 0.45 };
      e.pushes++;
      e.damage(this.dmg, { src: this });
    }
    this._fired({ t: T.map((e) => e.id) });
  }

  k_trap(dt, s) {
    this.traps = this.traps.filter((t) => t.alive);
    if (this.cd > 0 || this.traps.length >= s.traps || !this.spots.length) return;
    // only weave when enemies are on the field
    if (!this.match.enemies.length) return;
    this.cd = s.cd;
    let spot = null;
    for (let tries = 0; tries < 10; tries++) {
      const c = this.spots[Math.floor(this.match.rand() * this.spots.length)];
      if (this.match.traps.every((t) => Math.hypot(t.x - c.x, t.z - c.z) > 1.6)) { spot = c; break; }
    }
    if (!spot) return;
    const delay = 0.55;
    const x = spot.x + (this.match.rand() - 0.5) * PATH_HALF, z = spot.z + (this.match.rand() - 0.5) * PATH_HALF;
    this.match.later(delay, () => this.match.addTrap(this, x, z, s));
    this._fired({ p: [[+x.toFixed(2), 0, +z.toFixed(2)]], d: [delay] });
  }

  k_wall(dt, s) {
    this.walls = this.walls.filter((w) => w.alive);
    if (this.cd > 0 || this.walls.length >= (s.walls || 1) || !this.spots.length) return;
    const spots = [...this.spots].sort((a, b) => a.d - b.d);
    const spot = spots.find((c) => this.match.walls.every((w) => Math.hypot(w.x - c.x, w.z - c.z) > 4));
    if (!spot) return;
    this.cd = s.cd;
    this.match.addWall(this, spot.x, spot.z, s);
  }

  // ================================================================ 1.3 behaviours
  // Gatling Hive: bullets whose fire rate ramps up while it keeps a target.
  k_spinup(dt, s) {
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T;
    this.spinK = Math.max(0, Math.min(1, this.spinK + (T.length ? dt / (s.spinT || 3) : -dt / 1.2)));
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd / (1 + this.spinK * ((s.spin || 2) - 1));
    const m = this.match, d = [];
    T.forEach((e, i) => {
      const delay = this.muzzle(i, _b).distanceTo(e.pos) / (s.pspd || 70);
      d.push(+delay.toFixed(3));
      const dmg = this.dmg;
      m.later(delay, () => e.alive && e.damage(dmg, { ap: s.ap, src: this }));
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  // Skypiercer Silo: homing missiles at several targets, splash, bonus vs air.
  k_missile(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    const m = this.match, d = [];
    T.forEach((e, i) => {
      const delay = 0.55 + i * 0.12 + this.muzzle(i, _b).distanceTo(e.pos) / 30;
      d.push(+delay.toFixed(3));
      const dmg = this.dmg, last = e.pos.clone();
      m.later(delay, () => m.aoe(e.alive ? e.pos.clone() : last, s.splash, dmg, { src: this, airMul: s.airMul, air: true, ground: true }));
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  // Enemies inside a forward cone (arcDeg = total degrees) toward angle `ang`.
  _inCone(s, ang, range, arcDeg) {
    const half = (arcDeg * Math.PI) / 360, out = [];
    for (const e of this.match.enemies) {
      if (!this._ok(e, s)) continue;
      const dx = e.pos.x - this.x, dz = e.pos.z - this.z, d = Math.hypot(dx, dz);
      if (d > range + e.size * 0.4) continue;
      let da = Math.atan2(dx, dz) - ang;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      if (Math.abs(da) > half && d > 1.4) continue;
      out.push(e);
    }
    return out;
  }

  // Cinder Bellows: rapid flame cone that burns.
  k_cone(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const ang = Math.atan2(T[0].pos.x - this.x, T[0].pos.z - this.z);
    for (const e of this._inCone(s, ang, this.range, s.arc || 80)) {
      e.damage(this.dmg, { ap: s.ap, src: this, num: Math.random() < 0.12 });
      if (s.burn) e.applyBurn(s.burn, 2.5, this);
    }
    this._fired({ a: +ang.toFixed(3) });
  }

  // Buzzsaw Thresher: sawblades that ricochet from enemy to enemy.
  k_ricochet(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    const m = this.match, chains = [], speed = 32;
    for (const first of T) {
      const chain = [first];
      const hit = new Set([first]);
      let cur = first;
      for (let i = 0; i < (s.bounces || 0); i++) {
        let best = null, bd = (s.bounceR || 7) ** 2;
        for (const o of m.enemies) {
          if (hit.has(o) || !this._ok(o, s)) continue;
          const d2 = o.pos.distanceToSquared(cur.pos);
          if (d2 < bd) { bd = d2; best = o; }
        }
        if (!best) break;
        chain.push(best);
        hit.add(best);
        cur = best;
      }
      let t = this.muzzle(0, _b).distanceTo(first.pos) / speed;
      chain.forEach((e, i) => {
        if (i > 0) t += chain[i - 1].pos.distanceTo(e.pos) / speed;
        const dmg = this.dmg * Math.pow(0.9, i);
        m.later(t, () => e.alive && e.damage(dmg, { ap: s.ap, src: this }));
      });
      chains.push(chain.map((e) => e.id));
    }
    this._fired({ c: chains });
  }

  // Nova Cannon: one huge charged blast.
  k_charge(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const e = T[0], m = this.match;
    const delay = this.muzzle(0, _b).distanceTo(e.pos) / 34 + 0.05;
    const dmg = this.dmg, last = e.pos.clone();
    m.later(delay, () => m.aoe(e.alive ? e.pos.clone() : last, s.splash, dmg, { src: this, ap: s.ap, stun: s.stun, air: true, ground: true }));
    this._fired({ t: [e.id], d: [+delay.toFixed(3)] });
  }

  // Solar Mirror Array: a continuous beam that burns everything along its line.
  k_sweep(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const e = T[0];
    const dx = e.pos.x - this.x, dz = e.pos.z - this.z, L = Math.hypot(dx, dz) || 1;
    const ux = dx / L, uz = dz / L, reach = this.range + 1, w = s.width || 1;
    for (const o of this.match.enemies) {
      if (!this._ok(o, s)) continue;
      const px = o.pos.x - this.x, pz = o.pos.z - this.z, along = px * ux + pz * uz;
      if (along < 0 || along > reach) continue;
      if (Math.abs(px * uz - pz * ux) > w + o.size * 0.4) continue;
      o.damage(this.dmg, { ap: s.ap, src: this, num: Math.random() < 0.06 });
      if (s.burn) o.applyBurn(s.burn, 1.5, this);
    }
    this._fired({ p: [[+(this.x + ux * reach).toFixed(2), +e.hitY().toFixed(2), +(this.z + uz * reach).toFixed(2)]] });
  }

  // Shared piercing shot (arrows, harpoons): line hits with travel time.
  _pierceShot(s, speed, onHit) {
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const m = this.match, shots = [], ids = [];
    T.forEach((e) => {
      const dx = e.pos.x - this.x, dz = e.pos.z - this.z, L = Math.hypot(dx, dz) || 1;
      const ux = dx / L, uz = dz / L, reach = this.range + 2;
      const hits = [];
      for (const o of m.enemies) {
        if (!this._ok(o, s)) continue;
        const px = o.pos.x - this.x, pz = o.pos.z - this.z, along = px * ux + pz * uz;
        if (along < 0 || along > reach) continue;
        if (Math.abs(px * uz - pz * ux) < 0.8 + o.size * 0.4) hits.push({ o, along });
      }
      hits.sort((a, b) => a.along - b.along);
      const used = hits.slice(0, s.pierce || 1);
      if (!used.some((h) => h.o === e)) used[used.length - 1] = { o: e, along: L };
      used.forEach((h, i) => {
        m.later(h.along / speed, () => h.o.alive && onHit(h.o, i));
        ids.push(h.o.id);
      });
      shots.push([+(this.x + ux * reach).toFixed(2), +e.hitY().toFixed(2), +(this.z + uz * reach).toFixed(2), +(reach / speed).toFixed(3)]);
    });
    this._fired({ p: shots, t: ids });
  }

  // Comet Archer: piercing arrows with a chance to crit for triple damage.
  k_arrow(dt, s) {
    this._pierceShot(s, 48, (o) => {
      const crit = this.match.rand() < (s.crit || 0);
      o.damage(this.dmg * (crit ? 3 : 1), { ap: s.ap, src: this, crit, num: crit || Math.random() < 0.3 });
    });
  }

  // Harpoon Ballista: piercing harpoons; pins the first enemy hit, bonus vs minibosses/bosses.
  k_harpoon(dt, s) {
    this._pierceShot(s, 34, (o, i) => {
      const big = o.boss || o.mini;
      o.damage(this.dmg * (big ? s.bigMul || 1 : 1), { ap: s.ap, src: this, num: true });
      if (i === 0 && s.pin) o.applyStun(s.pin);
    });
  }

  // Kunai Shade: fast multi-target throws, extra damage to hidden enemies, poison later.
  k_kunai(dt, s) {
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const m = this.match, d = [];
    T.forEach((e, i) => {
      const delay = this.muzzle(i, _b).distanceTo(e.pos) / 45;
      d.push(+delay.toFixed(3));
      const dmg = this.dmg * (e.stealth ? s.hiddenMul || 1 : 1);
      m.later(delay, () => {
        if (!e.alive) return;
        e.damage(dmg, { ap: s.ap, src: this });
        if (s.burn) e.applyBurn(s.burn, 2, this);
      });
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  // Storm Caller: lightning strikes from the sky on several enemies; chance to stun.
  k_strike(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, 30);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    const m = this.match;
    const picks = T.slice(0, Math.min(s.strikes || 1, T.length));
    const d = picks.map((_, i) => +(0.25 + i * 0.12).toFixed(2));
    picks.forEach((e, i) => {
      const p0 = e.pos.clone();
      m.later(d[i], () => {
        const p = e.alive ? e.pos.clone() : p0;
        m.aoe(p, s.splash || 1.5, this.dmg, { src: this, air: true, ground: true });
        if (e.alive && s.stun && m.rand() < (s.stunCh || 0)) e.applyStun(s.stun);
      });
    });
    this._fired({ t: picks.map((e) => e.id), p: picks.map((e) => [+e.pos.x.toFixed(2), 0, +e.pos.z.toFixed(2)]), d });
  }

  // Cryo Battery: ice canisters that splash, slow, and later freeze/shatter.
  k_cryo(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    const m = this.match, d = [];
    T.forEach((e, i) => {
      const delay = this.muzzle(i, _b).distanceTo(e.pos) / 24 + 0.2;
      d.push(+delay.toFixed(3));
      const dmg = this.dmg, last = e.pos.clone();
      m.later(delay, () => {
        const p = e.alive ? e.pos : last;
        for (const o of m.enemies) {
          if (!o.alive || !o.targetable || (o.flying && !s.air)) continue;
          const rr = s.splash + o.size * 0.45, dx = o.pos.x - p.x, dz = o.pos.z - p.z;
          if (dx * dx + dz * dz > rr * rr) continue;
          o.damage(dmg, { src: this });
          o.applySlow(s.slow, s.slowDur || 2.5);
          if (s.shatter) o.applyShatter(s.shatter, 3);
          if (s.freeze && m.rand() < 0.35) o.applyStun(s.freeze);
        }
      });
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  // Thunder Gong: radial shockwave, ground and air, with knockback and slow.
  k_pulse(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, 40);
    if (!T.length) return;
    this.aim = T.slice(0, 1);
    this.cd = s.cd;
    for (const e of T) {
      e.damage(this.dmg, { src: this, ap: s.ap });
      if (s.slow) e.applySlow(s.slow, 1.5);
      if (s.stun) e.applyStun(s.stun);
      if (s.push && !e.boss) e.knock = { v: (-s.push * (e.mini ? 0.3 : 1)) / 0.35, t: 0.35 };
    }
    this._fired({ n: T.length });
  }

  // Tar Pitcher: lobs tar pools onto the road (slowing, scalding traps).
  k_tar(dt, s) {
    this.k_trap(dt, s);
  }

  // Bellhammer Paladin: a hammer swing that hits everything in a frontal arc.
  k_cleave(dt, s) {
    const T = this.targets(this.range, 1);
    this.aim = T;
    if (this.cd > 0 || !T.length) return;
    this.cd = s.cd;
    const ang = Math.atan2(T[0].pos.x - this.x, T[0].pos.z - this.z);
    const hit = this._inCone(s, ang, this.range, s.arc || 140);
    for (const e of hit) {
      e.damage(this.dmg, { ap: s.ap, src: this, num: true });
      if (s.stun) e.applyStun(s.stun);
      if (s.push && !e.boss) e.knock = { v: (-s.push * (e.mini ? 0.3 : 1)) / 0.3, t: 0.3 };
    }
    this._fired({ a: +ang.toFixed(3), t: hit.slice(0, 8).map((e) => e.id) });
  }

  // Gloom Alchemist: acid flasks - splash, armor strip, burn, slow, shatter.
  k_potion(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, s.multi || 1);
    this.aim = T.slice(0, 1);
    if (!T.length) return;
    this.cd = s.cd;
    const m = this.match, d = [];
    T.forEach((e, i) => {
      const delay = this.muzzle(i, _b).distanceTo(e.pos) / 22 + 0.15;
      d.push(+delay.toFixed(3));
      const dmg = this.dmg, last = e.pos.clone();
      m.later(delay, () => {
        const p = e.alive ? e.pos : last;
        for (const o of m.enemies) {
          if (!o.alive || !o.targetable || (o.flying && !s.air)) continue;
          const rr = s.splash + o.size * 0.45, dx = o.pos.x - p.x, dz = o.pos.z - p.z;
          if (dx * dx + dz * dz > rr * rr) continue;
          o.damage(dmg, { src: this });
          if (s.strip) o.applyStrip(s.strip, 4);
          if (s.burn) o.applyBurn(s.burn, 3, this);
          if (s.slow) o.applySlow(s.slow, 2);
          if (s.shatter) o.applyShatter(s.shatter, 3);
        }
      });
    });
    this._fired({ t: T.map((e) => e.id), d });
  }

  // Chainbinder: spectral chains hold enemies in place (bosses resist, but are slowed).
  k_bind(dt, s) {
    if (this.cd > 0) return;
    const T = this.targets(this.range, 30).filter((e) => e.holdT <= 0.05 && !(e.ccImmune && e.slowT > 0.3));
    const picks = T.slice(0, s.multi || 1);
    this.aim = picks.slice(0, 1);
    if (!picks.length) return;
    this.cd = s.cd;
    const durs = [];
    for (const e of picks) {
      // bosses and minibosses can't be held: the chains drag on them instead
      const dur = e.ccImmune ? 0 : s.hold || 1.5;
      if (dur) e.holdT = Math.max(e.holdT, dur);
      else e.applySlow(0.5, s.hold || 1.5);
      e.damage(this.dmg, { src: this });
      if (s.shatter) e.applyShatter(s.shatter, dur + 1);
      durs.push(+dur.toFixed(2));
    }
    this._fired({ t: picks.map((e) => e.id), d: durs });
  }

  // ---------------------------------------------------------------- abilities (host)
  useAbility() {
    const a = this.def.ability;
    if (!this.abilityReady) return false;
    const s = this.st, m = this.match;
    this.abilityCd = this.abilityMax;
    if (a.id === 'rally') {
      m.rallyT = s.rallyT || 8;
      m.rallyMul = s.rally || 1.5;
    } else if (a.id === 'quake') {
      for (const e of m.enemies) {
        if (e.flying || !e.alive) continue;
        if (Math.hypot(e.pos.x - this.x, e.pos.z - this.z) <= 15) {
          e.applyStun(2.5);
          e.damage(this.dmg * 2, { ap: 1, src: this });
        }
      }
    } else if (a.id === 'singularity') {
      for (const e of m.enemies) {
        if (!e.alive) continue;
        if (Math.hypot(e.pos.x - this.x, e.pos.z - this.z) > this.range) continue;
        if (e.ccImmune) e.applySlow(0.4, 3);
        else e.holdT = Math.max(e.holdT, 3);
      }
    } else if (a.id === 'starfall') {
      const spots = [];
      m.paths.forEach((p) => {
        for (let i = 0; i < p.pts.length; i += 3) {
          const q = p.pts[i];
          if (Math.hypot(q.x - this.x, q.z - this.z) <= this.range) spots.push(new THREE.Vector3(q.x, 0, q.z));
        }
      });
      const pick = [];
      for (let i = 0; i < 8 && spots.length; i++) pick.push(spots.splice(Math.floor(m.rand() * spots.length), 1)[0]);
      if (pick.length) this._meteors(pick, this.dmg * 2.5, (s.splash || 5) + 1, (s.burn || 10) * 2, true);
    }
    m.emit({ e: 'ab', id: this.id });
    m.vfxAbility(this);
    return true;
  }

  // Skins with a light path (The Solar Eye): the beam leaves the little sun, bounces mirror to mirror,
  // then enters the eye before the normal shot fires from it.
  _bounceFx(fx) {
    const pts = this.refs.bounce.map((o) => o.getWorldPosition(new THREE.Vector3()));
    pts.push(this.muzzle(0).clone());
    for (let i = 0; i < pts.length - 1; i++) {
      fx.beam(pts[i], pts[i + 1], 0xffc23a, 0.14, 0.24);
      fx.beam(pts[i], pts[i + 1], 0xfff6c0, 0.05, 0.24);
    }
  }

  // ---------------------------------------------------------------- cosmetic fire (host + clients)
  playFire(ev) {
    const m = this.match;
    if (!m.visual) return;
    const fx = m.fx, P = m.projectiles;
    const k = this.def.kind;
    const get = (id) => m.enemyById.get(id);
    this.fire = 1;
    const L = visLevel(this.def, this.level);
    this.lastFire = performance.now() / 1000;
    if (this.refs && this.refs.bounce) this._bounceFx(fx);
    switch (k) {
      case 'bullet':
      case 'flak':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          const from = this.muzzle(i).clone();
          fx.glowPuff(from, k === 'flak' ? 0xffb347 : 0xffe066, 1.2, 0.08);
          P.spawn({
            kind: k === 'flak' ? 'flak' : 'pellet', from, target: e, time: ev.d ? ev.d[i] : 0.15,
            onHit: (p) => {
              if (k === 'flak') fx.explosion(p, 0xffb347, 0.45);
              else fx.spark(p, 0xffe066, 4, 4, 0.25, 0.22, 2);
            },
          });
        });
        m.sfx(k === 'flak' ? 'flak' : 'shoot', this.pos);
        break;
      case 'splash': {
        const e = get(ev.t && ev.t[0]);
        const from = this.muzzle(Math.floor(Math.random() * 3)).clone();
        fx.glowPuff(from, 0xffa040, 2.2, 0.12);
        fx.smoke(from, 0xcccccc, 3, 0.8, 0.6, 1);
        const sc = (this.st.splash || 2.6) / 3;
        if (e) P.spawn({ kind: 'shell', from, target: e, time: ev.d ? ev.d[0] : 0.4, arc: 1.2, onHit: (p) => { fx.explosion(p, this.st.burn ? 0xff5a1a : 0xff9a3c, sc); m.sfx('boom', p); } });
        m.sfx('cannon', this.pos);
        break;
      }
      case 'burst':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          P.spawn({ kind: L >= 5 ? 'shardGold' : 'shard', from: this.muzzle(0).clone().add(_b.set(Math.cos(i * 2.4) * 1.1, 0, Math.sin(i * 2.4) * 1.1)), target: e, time: ev.d ? ev.d[i] : 0.3, onHit: (p) => fx.spark(p, 0x7ff6e6, 5, 4, 0.3, 0.28, 2) });
        });
        m.sfx('shard', this.pos);
        break;
      case 'rail': {
        const from = this.muzzle(0).clone();
        const end = new THREE.Vector3(...ev.p[0]);
        fx.beam(from, end, 0x5ff0ff, L >= 6 ? 0.55 : 0.35, 0.22);
        fx.beam(from, end, 0xffffff, 0.12, 0.12);
        fx.glowPuff(from, 0x5ff0ff, 3, 0.15);
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (e) fx.spark({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, 0x5ff0ff, 10, 7, 0.4, 0.35, 2);
        });
        for (let i = 0; i < 8; i++) fx.trail(_b.lerpVectors(from, end, i / 8), 0x9ff6ff, 0.8, 0.5);
        fx.addShake(0.05);
        m.sfx('rail', this.pos);
        break;
      }
      case 'melee':
        this.spin += 1;
        fx.ring({ x: this.x, y: 0, z: this.z }, 0xff4f7a, 0.5, this.range, 0.25, { y: 1.2, intensity: 1.6 });
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (e) fx.spark({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, L >= 6 ? 0xff4f7a : 0xffffff, 4, 5, 0.25, 0.3, 3);
        });
        m.sfx('slash', this.pos);
        break;
      case 'mortar':
        (ev.p || []).forEach((pt, i) => {
          const from = this.muzzle(i).clone();
          fx.glowPuff(from, 0xffa040, 2, 0.12);
          fx.smoke(from, 0xbbbbbb, 4, 1, 0.8, 2);
          const to = new THREE.Vector3(pt[0], 0.2, pt[2]);
          const sc = (this.st.splash || 4) / 3.2;
          P.spawn({ kind: 'mortar', from, to, time: ev.d ? ev.d[i] : 1.25, arc: 9, onHit: (p) => { fx.explosion(p, this.st.burn ? 0xff5a1a : 0xff9a3c, sc); m.sfx('boom', p); } });
        });
        m.sfx('mortar', this.pos);
        break;
      case 'chain': {
        let from = this.muzzle(0).clone();
        fx.glowPuff(from, 0x9fe8ff, 2.5, 0.15);
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (!e) return;
          const to = new THREE.Vector3(e.pos.x, e.hitY(), e.pos.z);
          fx.bolt(from, to, 0x9fe8ff, 0.2, 0.12);
          fx.spark(to, 0xbff0ff, 5, 5, 0.25, 0.25, 3);
          from = to;
        });
        m.sfx('zap', this.pos);
        break;
      }
      case 'meteor':
        (ev.p || []).forEach((pt, i) => {
          const to = new THREE.Vector3(pt[0], 0.3, pt[2]);
          const from = new THREE.Vector3(pt[0] - 8, 34, pt[2] - 5);
          fx.ring(to, 0xff8a3a, (this.st.splash || 5) * 0.9, (this.st.splash || 5) * 0.9, ev.d ? ev.d[i] : 0.9, { grow: false, opacity: 0.6, intensity: 1.2 });
          P.spawn({ kind: ev.n ? 'star' : 'meteor', from, to, time: ev.d ? ev.d[i] : 0.9, onHit: (p) => { fx.explosion(p, 0xff7a1a, 1.6); fx.ring(p, 0xffd24a, 1, (this.st.splash || 5) * 1.3, 0.6, { y: 0.2 }); m.sfx('boom', p); } });
        });
        m.sfx('cast', this.pos);
        break;
      case 'frost':
        fx.frostBurst({ x: this.x, y: 0, z: this.z }, this.range);
        if (ev.n) fx.ring({ x: this.x, y: 0, z: this.z }, 0xffffff, this.range, this.range, 0.4, { grow: false, opacity: 0.5 });
        m.sfx('frost', this.pos);
        break;
      case 'slam':
        fx.slam({ x: this.x, y: 0, z: this.z }, this.range);
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (e) fx.dust(e.pos, 3);
        });
        m.sfx('slam', this.pos);
        break;
      case 'eye':
      case 'hex': {
        const col = k === 'eye' ? 0xffe066 : 0xb26bff;
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          const from = this.muzzle(i).clone();
          const to = new THREE.Vector3(e.pos.x, e.hitY(), e.pos.z);
          fx.beam(from, to, col, k === 'hex' ? 0.2 : 0.12, 0.12);
          fx.spark(to, col, 4, 3, 0.25, 0.25, 2);
          if (k === 'hex') fx.ring(to, col, 0.3, 1.4, 0.3, { y: to.y, vertical: false });
        });
        m.sfx(k === 'eye' ? 'laser' : 'hex', this.pos);
        break;
      }
      case 'gravity':
        fx.ring({ x: this.x, y: 0, z: this.z }, 0xd05cff, this.range, 0.4, 0.5, { y: 0.3, intensity: 2 });
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (!e) return;
          for (let i = 0; i < 4; i++) fx.trail(_b.set(e.pos.x + (this.x - e.pos.x) * (i / 4), e.hitY(), e.pos.z + (this.z - e.pos.z) * (i / 4)), 0xd05cff, 0.6, 0.5);
          fx.spark({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, 0xd05cff, 5, 3, 0.4, 0.3, 0);
        });
        m.sfx('gravity', this.pos);
        break;
      case 'trap':
        (ev.p || []).forEach((pt, i) => {
          P.spawn({ kind: 'spike', from: this.muzzle(0).clone().setY(2), to: new THREE.Vector3(pt[0], 0.2, pt[2]), time: ev.d ? ev.d[i] : 0.55, arc: 3, onHit: (p) => fx.dust(p, 4, 0xb26bff) });
        });
        m.sfx('throw', this.pos);
        break;
      default:
        this._playFireV13(ev, k, fx, P, get, L);
    }
  }

  // Fire visuals for the 1.3 towers (runs on host and LAN clients alike).
  _playFireV13(ev, k, fx, P, get, L) {
    const m = this.match;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    switch (k) {
      case 'spinup':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          const from = this.muzzle(i).clone();
          fx.glowPuff(from, 0xffc23a, 1.1, 0.06);
          P.spawn({ kind: 'honey', from, target: e, time: ev.d ? ev.d[i] : 0.15, onHit: (p) => fx.spark(p, 0xffc23a, 3, 4, 0.2, 0.2, 2) });
        });
        if (Math.random() < 0.5) m.sfx('shoot', this.pos);
        break;
      case 'missile':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          const from = this.muzzle(i).clone();
          fx.smoke(from, 0xdddddd, 4, 1.0, 0.8, 2.5);
          fx.glowPuff(from, 0xffa040, 2, 0.15);
          P.spawn({ kind: 'missile', from, target: e, time: ev.d ? ev.d[i] : 1, arc: 7, onHit: (p) => { fx.explosion(p, 0xff7a3a, (this.st.splash || 2.2) / 2.6); m.sfx('boom', p); } });
        });
        m.sfx('mortar', this.pos);
        break;
      case 'cone': {
        const a = ev.a || 0, half = ((this.st.arc || 80) * Math.PI) / 360, from = this.muzzle(0).clone();
        for (let i = 0; i < 6; i++) {
          const r = 0.8 + Math.random() * this.range, aa = a + (Math.random() * 2 - 1) * half * 0.9;
          fx.fire({ x: this.x + Math.sin(aa) * r, y: from.y - 0.4 + Math.random() * 0.6, z: this.z + Math.cos(aa) * r }, 0.6 + (r / this.range) * 0.9);
        }
        fx.glowPuff(from, L >= 4 ? 0x7fc8ff : 0xff8a3a, 1.6, 0.1);
        if (Math.random() < 0.35) m.sfx('fire', this.pos);
        break;
      }
      case 'ricochet':
        (ev.c || []).forEach((chain, ci) => {
          let from = this.muzzle(ci).clone();
          const leg = (j) => {
            const e = get(chain[j]);
            if (!e) return;
            const to = V(e.pos.x, e.hitY(), e.pos.z);
            P.spawn({ kind: L >= 6 ? 'sawGold' : 'saw', from, to, time: Math.max(0.05, from.distanceTo(to) / 32), onHit: (p) => {
              fx.spark(p, 0xdfe6f2, 6, 6, 0.25, 0.22, 3);
              from = p.clone();
              if (j + 1 < chain.length) leg(j + 1);
            } });
          };
          leg(0);
        });
        m.sfx('slash', this.pos);
        break;
      case 'charge': {
        const e = get(ev.t && ev.t[0]);
        const from = this.muzzle(0).clone();
        fx.glowPuff(from, 0xd9a6ff, 3.5, 0.25);
        fx.addShake(0.12);
        if (e) P.spawn({ kind: 'nova', from, target: e, time: ev.d ? ev.d[0] : 0.4, onHit: (p) => {
          fx.explosion(p, 0xb98cff, (this.st.splash || 4) / 2.2);
          fx.ring(p, 0xffe9ff, 1, (this.st.splash || 4) * 1.2, 0.5, { y: 0.3, intensity: 2.6 });
          m.sfx('boom', p);
        } });
        m.sfx('rail', this.pos);
        break;
      }
      case 'sweep': {
        const from = this.muzzle(0).clone();
        const end = V(...ev.p[0]);
        const w = (this.st.width || 1) * 0.3;
        fx.beam(from, end, 0xffc23a, w + 0.12, 0.22);
        fx.beam(from, end, 0xfff6c0, w * 0.4 + 0.05, 0.22);
        if (Math.random() < 0.5) fx.spark(end, 0xffd24a, 3, 3, 0.25, 0.25, 2);
        if (Math.random() < 0.3) for (let i = 0; i < 3; i++) fx.trail(_b.lerpVectors(from, end, Math.random()), 0xffe066, 0.5, 0.3);
        if (Math.random() < 0.15) m.sfx('laser', this.pos);
        break;
      }
      case 'arrow':
      case 'harpoon':
        (ev.p || []).forEach((pt, i) => {
          const from = this.muzzle(i).clone();
          const to = V(pt[0], pt[1], pt[2]);
          P.spawn({ kind: k === 'arrow' ? (L >= 5 ? 'arrowStar' : 'arrow') : 'harpoon', from, to, time: pt[3] || 0.4 });
          if (k === 'harpoon') { fx.dust(from, 3, 0x9a7a5a); fx.addShake(0.04); }
          else fx.glowPuff(from, 0xbfe0ff, 1.2, 0.1);
        });
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (e) fx.spark({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, k === 'arrow' ? 0xbfe0ff : 0xdfe6f2, 6, 5, 0.3, 0.3, 2);
        });
        m.sfx(k === 'arrow' ? 'shard' : 'throw', this.pos);
        break;
      case 'kunai':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          P.spawn({ kind: 'kunai', from: this.muzzle(i).clone(), target: e, time: ev.d ? ev.d[i] : 0.2, onHit: (p) => fx.spark(p, this.st.burn ? 0x8cff6a : 0xd8d0ff, 4, 4, 0.22, 0.22, 2) });
        });
        m.sfx('slash', this.pos);
        break;
      case 'strike':
        (ev.p || []).forEach((pt, i) => {
          const to = V(pt[0], 0.3, pt[2]);
          const sky = V(pt[0] + (Math.random() - 0.5) * 3, 16, pt[2] + (Math.random() - 0.5) * 3);
          fx.ring(to, 0x9fd8ff, 0.4, (this.st.splash || 1.6) * 1.2, ev.d ? ev.d[i] : 0.25, { grow: false, opacity: 0.5 });
          P.spawn({ kind: 'none', from: to, to, time: ev.d ? ev.d[i] : 0.25, onHit: () => {
            const e = get(ev.t && ev.t[i]);
            const hit = e ? V(e.pos.x, e.hitY(), e.pos.z) : to;
            fx.bolt(sky, hit, 0xcfe8ff, 0.28, 0.28, 9);
            fx.bolt(sky, hit, 0x7fb8ff, 0.22, 0.14, 7);
            fx.explosion(hit, 0x9fd8ff, 0.7);
            m.sfx('zap', hit);
          } });
        });
        fx.glowPuff(this.muzzle(0).clone(), 0xcfe8ff, 3, 0.2);
        break;
      case 'cryo':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          const from = this.muzzle(i).clone();
          fx.smoke(from, 0xe8fbff, 3, 0.8, 0.6, 1);
          P.spawn({ kind: 'icecan', from, target: e, time: ev.d ? ev.d[i] : 0.5, arc: 3, onHit: (p) => {
            fx.frostBurst(p, this.st.splash || 2.5);
            fx.ring(p, 0xbff4ff, 0.5, (this.st.splash || 2.5) * 1.1, 0.4, { y: 0.3, intensity: 2 });
            m.sfx('frost', p);
          } });
        });
        m.sfx('cannon', this.pos);
        break;
      case 'pulse':
        fx.ring({ x: this.x, y: 0, z: this.z }, 0xffd24a, 0.8, this.range, 0.45, { y: 1.4, intensity: 2.4 });
        fx.ring({ x: this.x, y: 0, z: this.z }, 0xffffff, 0.5, this.range * 0.9, 0.3, { y: 0.4, intensity: 1.6 });
        fx.slam({ x: this.x, y: 0, z: this.z }, this.range * 0.8, 0xffe08a);
        fx.addShake(0.08);
        m.sfx('gong', this.pos);
        break;
      case 'tar':
        (ev.p || []).forEach((pt, i) => {
          P.spawn({ kind: 'tarblob', from: this.muzzle(0).clone(), to: V(pt[0], 0.2, pt[2]), time: ev.d ? ev.d[i] : 0.55, arc: 5, onHit: (p) => { fx.dust(p, 6, 0x2a2018); fx.smoke(p, 0x3a3028, 3, 0.8, 0.6, 0.6); } });
        });
        m.sfx('throw', this.pos);
        break;
      case 'cleave': {
        const a = ev.a || 0, r = this.range * 0.6;
        const p = { x: this.x + Math.sin(a) * r, y: 0, z: this.z + Math.cos(a) * r };
        fx.slam(p, this.range * 0.7, 0xffe08a);
        fx.ring(p, 0xffd24a, 0.5, this.range * 0.8, 0.35, { y: 0.4, intensity: 2.2 });
        (ev.t || []).forEach((id) => {
          const e = get(id);
          if (e) fx.spark({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, 0xfff0b0, 6, 6, 0.3, 0.3, 3);
        });
        fx.addShake(0.06);
        m.sfx('slam', this.pos);
        break;
      }
      case 'potion':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          P.spawn({ kind: 'flask', from: this.muzzle(i).clone(), target: e, time: ev.d ? ev.d[i] : 0.5, arc: 3.5, onHit: (p) => {
            const sp = this.st.splash || 2;
            fx.ring(p, 0x8cff6a, 0.4, sp * 1.1, 0.4, { y: 0.25, intensity: 1.8 });
            fx.spark(p, 0x8cff6a, 10, 5, 0.5, 0.35, 0);
            fx.smoke(p, 0x6adf5a, 4, sp * 0.6, 0.9, 0.8);
            m.sfx('hex', p);
          } });
        });
        m.sfx('throw', this.pos);
        break;
      case 'bind':
        (ev.t || []).forEach((id, i) => {
          const e = get(id);
          if (!e) return;
          const from = this.muzzle(0).clone();
          const to = V(e.pos.x, e.hitY(), e.pos.z);
          const life = Math.max(0.6, ev.d ? ev.d[i] : 1);
          fx.beam(from, to, 0x9a8cff, 0.16, Math.min(life, 1.2));
          fx.beam(from, to, 0xe8e0ff, 0.05, Math.min(life, 1.2));
          fx.ring(to, 0x9a8cff, 0.3, 1.3, life, { y: to.y, grow: false, opacity: 0.8 });
          fx.spark(to, 0xc8beff, 8, 4, 0.4, 0.3, 0);
        });
        m.sfx('hex', this.pos);
        break;
    }
  }

  // ---------------------------------------------------------------- per-frame visuals
  updateView(dt, t) {
    const v = this.view;
    if (!v) return;
    const m = this.match;
    // smooth aim
    const yawObj = this.refs.yaw;
    if (yawObj && !this.refs.noAim) {
      const tgt = this.aim[0] || (this.aimIds[0] !== undefined ? m.enemyById.get(this.aimIds[0]) : null);
      if (tgt && tgt.alive) {
        const want = Math.atan2(tgt.pos.x - this.x, tgt.pos.z - this.z);
        let d = want - this.yaw;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        this.yaw += d * Math.min(1, dt * 12);
      } else this.yaw += Math.sin(t * 0.4 + this.id) * dt * 0.15;
      yawObj.rotation.y = this.yaw;
    }
    this.fire = Math.max(0, this.fire - dt * 6);
    const spinV = this.def.kind === 'melee' ? 6 : 0;
    this.spin += dt * (this.def.id === 'pellet' && this.level >= 6 && this.aim.length ? 30 : spinV * 0.2);
    const stunned = this.stunT > 0;
    if (this.def.kind === 'spinup') {
      const on = this.aim.length || this.aimIds.length ? 1 : 0;
      this.spinVis = Math.max(0, Math.min(1, (this.spinVis || 0) + (on ? dt / (this.st.spinT || 3) : -dt / 1.2)));
      this.spin += dt * (on ? 4 + 34 * this.spinVis : 0);
    }
    const chargeK = this.st.cd ? Math.min(1, (performance.now() / 1000 - this.lastFire) / (this.st.cd / (this.buff.rate * (m.rateMul || 1)))) : 1;
    const engaged = this.aim.length || this.aimIds.length ? 1 : 0;
    this.aimK = (this.aimK || 0) + (engaged - (this.aimK || 0)) * Math.min(1, dt * 3);
    animate(v, { t: stunned ? 0 : t + this.id * 1.7, fire: this.fire, spin: this.spin * (this.def.kind === 'melee' ? 2.2 : 1), aim: this.aimK, charge: chargeK });
    // drop-in + upgrade pop
    if (this.dropT < 1) {
      this.dropT = Math.min(1, this.dropT + dt * 2.6);
      const k = this.dropT;
      const bounce = k < 0.6 ? 1 - Math.pow(k / 0.6, 2) : Math.abs(Math.sin((k - 0.6) * 7.8)) * (1 - k) * 0.6;
      v.position.y = m.world.height(this.x, this.z) + bounce * 4;
      const sq = k > 0.55 && k < 0.8 ? 1 - Math.sin(((k - 0.55) / 0.25) * Math.PI) * 0.25 : 1;
      v.scale.set(2 - sq, sq, 2 - sq);
      if (this.dropT >= 1) v.scale.setScalar(1);
    } else if (this.popT > 0) {
      this.popT += dt;
      const k = Math.min(1, this.popT / 0.5);
      const s = 1 + Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.35;
      v.scale.set(s, 2 - s, s);
      if (k >= 1) {
        this.popT = 0;
        v.scale.setScalar(1);
      }
    }
    // beams for prism lancers (continuous)
    if (this.def.kind === 'beam' && !stunned) {
      const ids = this.aim.length ? this.aim : this.aimIds.map((id) => m.enemyById.get(id)).filter(Boolean);
      ids.forEach((e, i) => {
        if (!e || !e.alive) return;
        const from = this.muzzle(i).clone();
        const to = new THREE.Vector3(e.pos.x, e.hitY(), e.pos.z);
        const ramp = Math.min(1, (this.beamT[i] || 0) / 3);
        m.fx.beam(from, to, i ? 0xff7ad9 : 0xc89bff, 0.16 + ramp * 0.22 + Math.sin(t * 40) * 0.03, dt * 1.5);
        m.fx.beam(from, to, 0xffffff, 0.06 + ramp * 0.06, dt * 1.5);
        if (Math.random() < dt * 20) m.fx.spark(to, 0xff9be6, 2, 3, 0.25, 0.25, 2);
      });
      if (!this.match.isHost) ids.forEach((e, i) => (this.beamT[i] = (this.beamT[i] || 0) + dt));
    }
    // stun halo
    if (stunned) {
      if (!this.stunHalo) {
        const g = new THREE.Group();
        for (let i = 0; i < 4; i++) {
          const s = new THREE.Mesh(G.star4, glow(0xffe066, 2));
          s.scale.setScalar(0.4);
          s.position.set(Math.cos(i * 1.57) * 0.8, 0, Math.sin(i * 1.57) * 0.8);
          g.add(s);
        }
        this.stunHalo = g;
        v.add(g);
      }
      this.stunHalo.position.y = 3.4;
      this.stunHalo.rotation.y += dt * 4;
      this.stunHalo.visible = true;
    } else if (this.stunHalo) this.stunHalo.visible = false;
  }

  disposeView() {
    if (this.view) { this.match.towerGroup.remove(this.view); disposeOwned(this.view); }
    this.view = null;
  }

  sellValue() {
    return Math.floor(this.invested * 0.6);
  }
}
