// Match: the whole game simulation. The host (or a solo player) runs the authoritative simulation;
// LAN clients mirror it from snapshots + events. Every cosmetic reaction goes through handleEvent()
// so the host and clients see identical effects.
import * as THREE from 'three';
import { World } from '../world/world.js';
import { getMap, PATH_HALF, BOUNDS } from '../data/maps.js';
import { MODES, genWave, hpScale, waveBonus, DEBUFFS, coopFor } from '../data/modes.js';
import { MOD } from '../data/mods.js';
import { ENEMIES } from '../data/enemies.js';
import { TOWER_MAP, totalInvested, visLevel } from '../data/towers.js';
import { SKIN_MAP } from '../data/skins.js';
import { Enemy } from './enemy.js';
import { Tower } from './tower.js';
import { FX, NullFX } from './fx.js';
import { Projectiles } from './projectiles.js';
import { HealthBars, BlobShadows } from './bars.js';
import { rng } from '../world/noise.js';
import { G, Builder, animate } from '../engine/model.js';
import { glow, toon } from '../engine/materials.js';

const BOSS_FX = { fire: 0xff6a1a, time: 0x9ff6ff, stone: 0x3ff0d0 };

export class Match {
  constructor(o) {
    this.o = o;
    this.visual = !o.headless;
    this.isHost = o.isHost !== false;
    this.scene = o.scene;
    this.engine = o.engine;
    this.camera = o.camera;
    this.map = getMap(o.mapId);
    this.modeId = o.modeId;
    this.mode = MODES[o.modeId];
    this.seed = o.seed ?? ((Math.random() * 1e9) | 0);
    this._r = rng((this.seed ^ 0x9e3779b9) >>> 0);
    this.players = o.players;
    this.localId = o.localId;
    this.modifiers = o.modifiers || [];
    this.shadows = o.shadows !== false;
    this.audio = o.audio || null;
    this.world = new World(this.scene, this.map, { headless: !this.visual, grass: o.grass ?? 1 });
    this.paths = this.world.paths;
    this.root = new THREE.Group();
    this.root.name = 'match';
    this.scene.add(this.root);
    this.enemyGroup = new THREE.Group();
    this.towerGroup = new THREE.Group();
    this.propGroup = new THREE.Group();
    this.root.add(this.enemyGroup, this.towerGroup, this.propGroup);
    this.fx = this.visual ? new FX(this.scene, this.engine, this.camera) : new NullFX();
    this.projectiles = new Projectiles(this.scene, this.fx, this.visual);
    this.bars = this.visual ? new HealthBars(this.scene) : null;
    this.blobs = this.visual ? new BlobShadows(this.scene) : null;
    this.enemies = [];
    this.enemyById = new Map();
    this.towers = [];
    this.towerById = new Map();
    this.traps = [];
    this.walls = [];
    this.timers = [];
    this._id = 1;
    const mods = new Set(this.modifiers);
    this.maxLives = Math.max(1, Math.round(this.mode.lives * (mods.has('glass') ? 0.25 : 1)));
    this.lives = this.maxLives;
    this.cash = {};
    this.coop = coopFor(this.players.length);
    this.econMul = this.coop.econ;
    this.towerCap = this.coop.cap;
    this._bountyFrac = {};
    const startCash = Math.round(this.mode.cash * (mods.has('poor') ? 0.6 : 1) * this.econMul);
    for (const p of this.players) this.cash[p.id] = startCash;
    this.state = 'pre';
    this.wave = 0;
    this.timer = 30;
    this.time = 0;
    this.speed = 1;
    this.debuffs = [];
    this.rallyT = 0;
    this.rallyMul = 1;
    this.playerScale = this.coop.hp;
    // multi-path maps split the horde across shorter roads, so each enemy is a little frailer
    // split hordes are frailer; a map can override this (short multi-exit maps)
    this.mapHp = this.map.hpMul ?? (this.paths.length >= 3 ? 0.7 : this.paths.length > 1 ? 0.8 : 1);
    this.hpMul = (mods.has('tough') ? 1.3 : 1) * this.playerScale * this.mapHp;
    this.baseEnemySpeed = mods.has('swift') ? 1.2 : 1;
    this.noSupport = mods.has('nosupport');
    this.rangeMul = 1;
    this.rateMul = 1;
    this.enemySpeedMul = this.baseEnemySpeed;
    this.costMul = 1;
    this.incomeMul = 1;
    this.leakMul = 1;
    this.spawnQueue = [];
    this.waveInfo = null;
    this.wavePaid = true;
    this.skipVotes = new Set();
    this.autoSkip = false;
    this.events = [];
    this.buffT = 0;
    this.boss = null;
    this.stats = { kills: 0, leaks: 0, bossKills: 0, miniKills: 0, placed: {}, upgrades: 0, dmg: {}, earned: {}, waves: 0 };
    for (const p of this.players) {
      this.stats.dmg[p.id] = 0;
      this.stats.earned[p.id] = 0;
      this.stats.placed[p.id] = 0;
    }
    this.over = false;
    this.result = null;
    this.selected = null;
  }

  nid() {
    return this._id++;
  }
  rand() {
    return this._r();
  }
  notify(type, data) {
    if (this.o.onEvent) this.o.onEvent(type, data || {});
  }
  sfx(name, pos) {
    if (this.audio && this.visual) this.audio.play(name, pos);
  }
  emit(ev) {
    if (this.isHost && this.o.net) this.events.push(ev);
  }
  broadcast(ev) {
    this.emit(ev);
    this.handleEvent(ev, false);
  }
  later(delay, fn) {
    this.timers.push({ t: this.time + delay, fn });
  }
  player(id) {
    return this.players.find((p) => p.id === id);
  }
  addDamage(owner, d) {
    if (owner !== undefined && this.stats.dmg[owner] !== undefined) this.stats.dmg[owner] += d;
  }

  // ---------------------------------------------------------------- economy helpers
  costOf(defId, x, z) {
    const def = TOWER_MAP[defId];
    let disc = 0;
    if (x !== undefined) {
      for (const t of this.towers) {
        if (t.st.discount && Math.hypot(t.x - x, t.z - z) <= t.st.range) disc = Math.max(disc, t.st.discount);
      }
    }
    return Math.round(def.cost * this.costMul * (1 - disc * 0.5));
  }

  upgradeCost(t) {
    if (t.level >= t.maxLevel) return Infinity;
    return Math.round(t.def.ups[t.level].cost * this.costMul * (1 - t.buff.discount));
  }

  addCash(pid, amount, pos, show = true) {
    if (this.cash[pid] === undefined || amount === 0) return;
    this.cash[pid] += amount;
    if (amount > 0) this.stats.earned[pid] += amount;
    if (show && pos && amount > 0) this.broadcast({ e: 'cash', p: pid, a: Math.round(amount), x: +pos.x.toFixed(1), z: +pos.z.toFixed(1) });
  }

  // ---------------------------------------------------------------- placement
  canPlace(defId, x, z, pid) {
    const def = TOWER_MAP[defId];
    if (!def || def.archived) return { ok: false, reason: 'Archived tower', cost: 0 };
    if (!def) return { ok: false, reason: 'Unknown tower' };
    if (this.over) return { ok: false, reason: 'Match over' };
    if (this.noSupport && def.cat === 'support') return { ok: false, reason: 'Support disabled (modifier)' };
    const cost = this.costOf(defId, x, z);
    if ((this.cash[pid] ?? 0) < cost) return { ok: false, reason: 'Not enough cash', cost };
    if (x < BOUNDS.minX || x > BOUNDS.maxX || z < BOUNDS.minZ || z > BOUNDS.maxZ) return { ok: false, reason: 'Out of bounds', cost };
    const r = def.r;
    if (this.world.field.path(x, z) < PATH_HALF + r * 0.75 + 0.15) return { ok: false, reason: 'Too close to the road', cost };
    if (this.world.field.water(x, z) < r * 0.6) return { ok: false, reason: 'Can’t build on water', cost };
    for (const o of this.world.obstacles) if (Math.hypot(o.x - x, o.z - z) < o.r + r * 0.7) return { ok: false, reason: 'Blocked', cost };
    for (const t of this.towers) if (Math.hypot(t.x - x, t.z - z) < t.def.r + r + 0.05) return { ok: false, reason: 'Overlaps a tower', cost };
    if (def.limit) {
      const n = this.towers.filter((t) => t.owner === pid && t.def.id === defId).length;
      if (n >= def.limit) return { ok: false, reason: `${def.name} limit reached (${def.limit})`, cost };
    }
    if (this.towerCap && this.towersOf(pid) >= this.towerCap) return { ok: false, reason: `Tower cap reached (${this.towerCap})`, cost };
    return { ok: true, cost };
  }

  towersOf(pid, defId) {
    let n = 0;
    for (const t of this.towers) if (t.owner === pid && (!defId || t.def.id === defId)) n++;
    return n;
  }

  // Every player action funnels through here (local UI on host, or from the network).
  action(pid, a) {
    if (!this.isHost) return;
    if (this.over && a.a !== 'chat') return;
    switch (a.a) {
      case 'place': {
        const chk = this.canPlace(a.type, a.x, a.z, pid);
        if (!chk.ok) return this.notifyPlayer(pid, chk.reason);
        this.cash[pid] -= chk.cost;
        const skin = a.skin && SKIN_MAP[a.skin] && SKIN_MAP[a.skin].tower === a.type ? a.skin : null;
        const t = this._createTower(a.type, pid, a.x, a.z, { invested: chk.cost, skin });
        this.stats.placed[pid] = (this.stats.placed[pid] || 0) + 1;
        this.broadcast({ e: 'tw+', id: t.id, d: t.def.id, o: pid, x: +a.x.toFixed(2), z: +a.z.toFixed(2), l: 0, tm: t.targetMode, sk: skin });
        break;
      }
      case 'upgrade': {
        const t = this.towerById.get(a.id);
        if (!t || t.owner !== pid || t.level >= t.maxLevel) return;
        const c = this.upgradeCost(t);
        if (this.cash[pid] < c) return this.notifyPlayer(pid, 'Not enough cash');
        this.cash[pid] -= c;
        t.invested += c;
        t.level++;
        t.refresh();
        if (t.def.kind === 'trap' || t.def.kind === 'wall') t._pathSpots();
        this.stats.upgrades++;
        this.broadcast({ e: 'twu', id: t.id, l: t.level });
        this.buffT = 0;
        break;
      }
      case 'sell': {
        const t = this.towerById.get(a.id);
        if (!t || t.owner !== pid) return;
        this.addCash(pid, t.sellValue(), null, false);
        this._removeTower(t);
        this.broadcast({ e: 'tw-', id: t.id });
        break;
      }
      case 'target': {
        const t = this.towerById.get(a.id);
        if (!t || t.owner !== pid) return;
        t.targetMode = a.mode;
        this.broadcast({ e: 'twm', id: t.id, tm: a.mode });
        break;
      }
      case 'ability': {
        const t = this.towerById.get(a.id);
        if (!t || t.owner !== pid) return;
        t.useAbility();
        break;
      }
      case 'skip':
        this.voteSkip(pid);
        break;
      case 'start':
        if (this.state === 'pre') this.startWave(1);
        break;
      case 'speed':
        if (pid === this.players[0].id) this.speed = a.v;
        break;
    }
  }

  notifyPlayer(pid, msg) {
    if (pid === this.localId) this.notify('toast', { text: msg });
    else this.emit({ e: 'toast', p: pid, text: msg });
  }

  _createTower(defId, owner, x, z, o = {}) {
    const t = new Tower(this, defId, owner, x, z, o);
    this.towers.push(t);
    this.towerById.set(t.id, t);
    this.buffT = 0;
    return t;
  }

  _removeTower(t) {
    const i = this.towers.indexOf(t);
    if (i >= 0) this.towers.splice(i, 1);
    this.towerById.delete(t.id);
    for (const tr of t.traps) this._removeTrap(tr, false);
    for (const w of t.walls) this._removeWall(w, false);
    if (this.visual) {
      this.fx.sellTower(t.pos, t.colors || []);
      t.disposeView();
      this.sfx('sell', t.pos);
    }
    if (this.selected === t) this.selected = null;
    this.buffT = 0;
  }

  // ---------------------------------------------------------------- waves
  voteSkip(pid) {
    if (this.state === 'pre') return this.startWave(1);
    if (this.state === 'break') return this.startWave(this.wave + 1);
    if (this.state !== 'wave' || this.spawnQueue.length) return;
    if (this.wave >= this.mode.waves) return;
    if (this.waveInfo && this.waveInfo.kind === 'boss') return;
    this.skipVotes.add(pid);
    const need = Math.ceil(this.players.length / 2 + 0.01);
    if (this.skipVotes.size >= Math.min(this.players.length, need)) {
      this._payWave();
      this.startWave(this.wave + 1);
    }
  }

  startWave(n) {
    this.wave = n;
    this.state = 'wave';
    this.skipVotes.clear();
    this.wavePaid = false;
    const info = genWave(this.modeId, n, this.seed % 100000, this.paths.length);
    this.waveInfo = info;
    const hs = hpScale(this.modeId, n) * this.hpMul * (this.debuffs.includes('hides') ? 1.2 : 1);
    let alt = 0;
    for (const g of info.groups) {
      for (let i = 0; i < g.count; i++) {
        const path = g.path >= 0 ? g.path : alt++ % this.paths.length;
        const def = ENEMIES[g.unit];
        const mul = (def.boss || def.mini ? (g.hpMul || 1) * this.hpMul * (this.debuffs.includes('hides') ? 1.2 : 1) : hs) * (g.mods & MOD.HULK ? 2 : 1);
        // returning minibosses keep their first-appearance strength, pay a smaller bounty and don't take the boss bar
        this.spawnQueue.push({ t: this.time + g.delay + i * g.gap, unit: g.unit, path, hpMul: mul, rewardMul: g.rewardMul, quiet: !!g.reprise, mods: g.mods || 0 });
      }
    }
    this.spawnQueue.sort((a, b) => a.t - b.t);
    // Hard-mode curses
    if (this.mode.debuffWaves && this.mode.debuffWaves.includes(n)) {
      const avail = DEBUFFS.filter((d) => !this.debuffs.includes(d.id));
      if (avail.length) {
        const d = avail[Math.floor(this.rand() * avail.length)];
        this.debuffs.push(d.id);
        this._applyDebuffs();
        this.broadcast({ e: 'debuff', d: d.id });
      }
    }
    const special = info.groups.find((g) => g.special);
    this.broadcast({ e: 'wave', w: n, k: info.kind, b: special ? special.unit : null, t: info.title || null, c: info.color || null });
  }

  _applyDebuffs() {
    const d = new Set(this.debuffs);
    this.costMul = d.has('tax') ? 1.15 : 1;
    this.incomeMul = d.has('drought') ? 0.7 : 1;
    this.leakMul = d.has('brittle') ? 2 : 1;
    this.enemySpeedMul = this.baseEnemySpeed * (d.has('horde') ? 1.12 : 1);
    this.debuffRange = d.has('fog') ? 0.88 : 1;
    this.debuffRate = d.has('rust') ? 0.88 : 1;
  }

  _payWave() {
    if (this.wavePaid) return;
    this.wavePaid = true;
    this.stats.waves = Math.max(this.stats.waves, this.wave);
    const bonus = Math.round(waveBonus(this.modeId, this.wave) * this.incomeMul * this.econMul);
    for (const p of this.players) this.addCash(p.id, bonus, null, false);
    for (const t of this.towers) {
      const s = t.st;
      if (t.def.kind === 'income') this.addCash(t.owner, Math.round(s.income * (this.incomeMul < 1 ? 0.8 : 1)), t.pos);
      else if (t.def.kind === 'interest') this.addCash(t.owner, Math.min(s.cap, Math.floor(this.cash[t.owner] * s.interest)), t.pos);
      else if (t.def.kind === 'heal') {
        const before = this.lives;
        this.lives = Math.min(this.maxLives, this.lives + s.heal);
        if (this.lives > before) this.broadcast({ e: 'mend', id: t.id, a: Math.round(this.lives - before) });
      }
    }
    this.broadcast({ e: 'clear', w: this.wave, b: bonus });
  }

  _checkWaveEnd() {
    if (this.state !== 'wave' || this.spawnQueue.length || this.enemies.length) return;
    this._payWave();
    if (this.wave >= this.mode.waves) return this.end('won');
    this.state = 'break';
    this.timer = this.autoSkip ? 1.5 : this.mode.intermission;
  }

  end(result) {
    if (this.over) return;
    this.over = true;
    this.result = result;
    this.state = result;
    this.broadcast({ e: 'end', r: result, w: this.wave });
  }

  // ---------------------------------------------------------------- enemies
  spawnEnemy(unit, o) {
    const e = new Enemy(this, unit, o);
    this.enemies.push(e);
    this.enemyById.set(e.id, e);
    if (o.rewardMul) e.reward = Math.max(1, Math.round(e.reward * o.rewardMul));
    if ((e.boss || e.mini) && !o.quiet) {
      this.boss = e;
      if (this.isHost) this.broadcast({ e: 'bossin', id: e.id, u: unit });
    }
    return e;
  }

  summon(src, unit, count) {
    for (let i = 0; i < count; i++) {
      const e = this.spawnEnemy(unit, {
        path: src.pathIndex,
        dist: Math.max(0, src.dist - 1.5 - i * 0.9),
        hpMul: hpScale(this.modeId, Math.max(1, this.wave)) * this.hpMul,
        lane: (this.rand() - 0.5) * PATH_HALF,
      });
      e.reward = Math.ceil(e.def.reward * 0.5);
    }
    src.cast('summon', 1.0);
    this.broadcast({ e: 'summon', id: src.id });
  }

  killEnemy(e, src) {
    if (!e.alive) return;
    e.alive = false;
    this.stats.kills++;
    if (e.boss) this.stats.bossKills++;
    if (e.mini) this.stats.miniKills++;
    if (src) src.kills++;
    // rewards: every player earns the bounty
    // co-op splits the bounty economy: each player earns a share (whole dollars, the change carries over)
    for (const p of this.players) {
      const acc = (this._bountyFrac[p.id] || 0) + e.reward * this.econMul;
      const whole = Math.floor(acc);
      this._bountyFrac[p.id] = acc - whole;
      if (whole) this.addCash(p.id, whole, null, false);
    }
    // clover idols
    let best = null, bv = 0;
    for (const t of this.towers) {
      if (t.def.kind !== 'bounty') continue;
      if (Math.hypot(t.x - e.pos.x, t.z - e.pos.z) <= t.st.range && t.st.bounty > bv) {
        bv = t.st.bounty;
        best = t;
      }
    }
    if (best) {
      let amt = bv * (e.boss ? 50 : e.mini ? 15 : 1);
      if (best.st.lucky && this.rand() < best.st.lucky) amt *= 10;
      this.addCash(best.owner, amt, e.pos);
    }
    if (e.def.split) {
      const hs = (e.maxHp / e.def.hp) || 1;
      for (let i = 0; i < e.def.split.count; i++) {
        this.spawnEnemy(e.def.split.unit, { path: e.pathIndex, dist: Math.max(0, e.dist - i * 0.7), hpMul: hs, lane: (this.rand() - 0.5) * PATH_HALF });
      }
    }
    this.broadcast({ e: 'die', id: e.id, x: +e.pos.x.toFixed(2), z: +e.pos.z.toFixed(2) });
  }

  leak(e) {
    if (!e.alive) return;
    e.alive = false;
    this.stats.leaks++;
    const dmg = e.boss ? this.lives : e.def.dmg * this.leakMul * (e.mini ? 1 : 1);
    this.lives = Math.max(0, this.lives - dmg);
    this.broadcast({ e: 'leak', id: e.id, a: Math.round(dmg) });
    if (this.lives <= 0) this.end('lost');
  }

  _removeEnemy(e) {
    e.alive = false;
    e.disposeView();
    this.enemyById.delete(e.id);
    if (this.boss === e) this.boss = this.enemies.find((o) => o !== e && o.alive && (o.boss || o.mini)) || null;
  }

  aoe(p, r, dmg, o = {}) {
    let n = 0;
    for (const e of this.enemies) {
      if (!e.alive || !e.targetable) continue;
      if (e.flying && o.air === false) continue;
      if (!e.flying && o.ground === false) continue;
      const rr = r + e.size * 0.45;
      const dx = e.pos.x - p.x, dz = e.pos.z - p.z;
      if (dx * dx + dz * dz > rr * rr) continue;
      e.damage(!e.flying && o.groundMul ? dmg * o.groundMul : dmg, { ap: o.ap, src: o.src, airMul: o.airMul });
      if (o.stun) e.applyStun(o.stun);
      if (o.burn) e.applyBurn(o.burn, o.burnDur || 2.5, o.src);
      n++;
    }
    return n;
  }

  // ---------------------------------------------------------------- boss abilities
  stunTower(t, dur) {
    dur *= 1 - Math.min(1, t.buff.cleanse || 0);
    if (dur < 0.05) {
      this.broadcast({ e: 'ward', id: t.id });
      return;
    }
    t.stunT = Math.max(t.stunT, dur);
    this.broadcast({ e: 'tstun', id: t.id, d: +dur.toFixed(2) });
  }

  bossAbility(e, a) {
    const near = (r) => this.towers.filter((t) => Math.hypot(t.x - e.pos.x, t.z - e.pos.z) <= r);
    switch (a.type) {
      case 'stomp': {
        e.cast('stomp', 1.2);
        const fxk = a.fx || 'stone';
        this.broadcast({ e: 'tele', id: e.id, r: a.radius, d: 1.2, f: fxk });
        this.later(1.2, () => {
          if (!e.alive) return;
          for (const t of near(a.radius)) this.stunTower(t, a.stun);
          if (a.spawn && e.underAttack) this.summon(e, a.spawn.unit, a.spawn.count);
          this.broadcast({ e: 'stomp', id: e.id, r: a.radius, f: fxk });
        });
        break;
      }
      case 'summon':
        this.summon(e, a.unit, a.count);
        break;
      case 'snipe': {
        const list = near(a.range).sort((x, y) => y.level - x.level);
        if (!list.length) return;
        const t = list[Math.floor(this.rand() * Math.min(3, list.length))];
        this.broadcast({ e: 'snipe', id: e.id, t: t.id });
        this.later(0.7, () => this.towerById.get(t.id) && this.stunTower(t, a.stun));
        break;
      }
      case 'shieldUp':
        e.maxShield = Math.max(e.maxShield, e.maxHp * a.amount);
        e.shield = e.maxShield;
        this.broadcast({ e: 'bshield', id: e.id });
        break;
      case 'warcry':
        for (const o of this.enemies) {
          if (o.alive && o.pos.distanceTo(e.pos) <= a.radius) {
            o.warcryMul = a.mul;
            o.warcryT = a.dur;
          }
        }
        this.broadcast({ e: 'warcry', id: e.id, r: a.radius });
        break;
      case 'curse': {
        const list = a.radius >= 99 ? this.towers : near(a.radius);
        for (const t of list) {
          t.curseT = a.dur;
          t.curseMul = a.mul;
        }
        this.broadcast({ e: 'curse', id: e.id, r: a.radius, d: a.dur });
        break;
      }
      case 'harden':
        e.hardenMul = a.mul;
        e.hardenT = a.dur;
        this.broadcast({ e: 'harden', id: e.id, d: a.dur });
        break;
      case 'meteorRain': {
        const pool = [...this.towers];
        const picks = [];
        for (let i = 0; i < a.count && pool.length; i++) picks.push(pool.splice(Math.floor(this.rand() * pool.length), 1)[0]);
        this.broadcast({ e: 'mrain', id: e.id, t: picks.map((t) => t.id) });
        this.later(1.1, () => {
          for (const t of picks) if (this.towerById.get(t.id)) this.stunTower(t, a.stun);
        });
        break;
      }
    }
  }

  onPhase(e) {
    this.broadcast({ e: 'banner', text: `${e.def.name} is enraged!`, sub: 'Phase 2', color: '#ff5a4a' });
  }

  // ---------------------------------------------------------------- traps & walls
  addTrap(tower, x, z, s) {
    if (!this.towerById.get(tower.id)) return;
    const tr = { id: this.nid(), x, z, hits: s.trapHits, dmg: s.trapDmg * tower.buff.dmg, ap: s.ap || 0, slow: s.slow, splash: s.splash, owner: tower, cd: 0, alive: true, style: tower.def.kind === 'tar' ? 'tar' : '' };
    this.traps.push(tr);
    tower.traps.push(tr);
    this.broadcast({ e: 'trap+', id: tr.id, x: +x.toFixed(2), z: +z.toFixed(2), l: visLevel(tower.def, tower.level), s: tr.style });
  }

  _removeTrap(tr, broadcast = true) {
    if (!tr.alive) return;
    tr.alive = false;
    const i = this.traps.indexOf(tr);
    if (i >= 0) this.traps.splice(i, 1);
    if (tr.view) this.propGroup.remove(tr.view);
    this._deadTraps = this._deadTraps || {};
    this._deadTraps[tr.id] = tr;
    if (broadcast) this.broadcast({ e: 'trap-', id: tr.id });
  }

  _stepTraps(dt) {
    for (const tr of [...this.traps]) {
      tr.cd -= dt;
      if (tr.cd > 0) continue;
      const hit = [];
      for (const e of this.enemies) {
        if (!e.alive || e.flying || !e.targetable) continue;
        const dx = e.pos.x - tr.x, dz = e.pos.z - tr.z;
        if (dx * dx + dz * dz < 1.6 + e.size * 0.6) hit.push(e);
      }
      if (!hit.length) continue;
      tr.cd = 0.3;
      if (tr.splash) this.aoe({ x: tr.x, z: tr.z }, tr.splash, tr.dmg, { ap: tr.ap, src: tr.owner, air: false });
      else for (const e of hit.slice(0, 3)) e.damage(tr.dmg, { ap: tr.ap, src: tr.owner });
      if (tr.slow) for (const e of hit) e.applySlow(tr.slow, 1.2);
      tr.hits--;
      this.broadcast({ e: 'traph', id: tr.id });
      if (tr.hits <= 0) this._removeTrap(tr);
    }
  }

  addWall(tower, x, z, s) {
    const w = { id: this.nid(), x, z, hp: s.wallHp, maxHp: s.wallHp, dmg: (s.dmg || 4) * tower.buff.dmg, slow: s.slow, owner: tower, alive: true, tick: 0, distOn: {} };
    this.paths.forEach((p, i) => {
      const n = p.nearest(x, z);
      if (n.dist < PATH_HALF + 0.8) w.distOn[i] = n.along;
    });
    const self = this;
    w.hit = (e, dt) => {
      if (e.boss || e.mini) w.hp -= w.maxHp * dt * (e.boss ? 4 : 0.8);
      else w.hp -= (3 + e.def.dmg * 4) * Math.sqrt(Math.max(1, e.maxHp / e.def.hp)) * dt;
      if (w.hp <= 0) self._removeWall(w);
    };
    this.walls.push(w);
    tower.walls.push(w);
    const p = this.paths[Object.keys(w.distOn)[0] | 0];
    const tmp = new THREE.Vector3();
    const ang = p ? p.sample(w.distOn[Object.keys(w.distOn)[0] | 0] || 0, tmp) : 0;
    w.ang = ang;
    this.broadcast({ e: 'wall+', id: w.id, x: +x.toFixed(2), z: +z.toFixed(2), a: +ang.toFixed(3), l: tower.level });
  }

  _removeWall(w, broadcast = true) {
    if (!w.alive) return;
    w.alive = false;
    const i = this.walls.indexOf(w);
    if (i >= 0) this.walls.splice(i, 1);
    if (w.owner && this.towerById.get(w.owner.id)) w.owner.cd = Math.max(w.owner.cd, w.owner.st.cd || 10);
    for (const e of this.enemies) if (e.blocked === w) e.blocked = null;
    this._lastWall = w;
    if (broadcast) this.broadcast({ e: 'wall-', id: w.id });
    else this._wallGone(w);
  }

  wallAhead(e) {
    for (const w of this.walls) {
      const a = w.distOn[e.pathIndex];
      if (a === undefined) continue;
      if (e.dist <= a - 0.7 && e.dist >= a - 1.8) return w;
    }
    return null;
  }

  _stepWalls(dt) {
    for (const w of this.walls) {
      w.tick -= dt;
      const blocked = [];
      for (const e of this.enemies) if (e.blocked === w && e.alive) blocked.push(e);
      if (w.slow) {
        for (const e of this.enemies) {
          if (!e.alive || e.flying) continue;
          if (Math.hypot(e.pos.x - w.x, e.pos.z - w.z) < 4) e.applySlow(w.slow, 0.4);
        }
      }
      if (w.tick <= 0 && blocked.length) {
        w.tick = 0.5;
        for (const e of blocked) e.damage(w.dmg, { src: w.owner, ap: 0.5 });
      }
    }
  }

  // ---------------------------------------------------------------- buffs
  computeBuffs() {
    const sup = this.towers.filter((t) => t.def.kind === 'buff' || t.def.kind === 'heal');
    for (const t of this.towers) {
      let rate = 1, cmd = 1, forge = 1, beac = 1, range = 1, detect = false, disc = 0, cleanse = 0;
      for (const s of sup) {
        if (s === t || s.stunT > 0) continue;
        const st = s.st;
        if (Math.hypot(s.x - t.x, s.z - t.z) > (st.range || 0) * this.rangeMul) continue;
        if (st.bRate) rate = Math.max(rate, st.bRate);
        if (st.bDmg) {
          if (s.def.id === 'commander') cmd = Math.max(cmd, st.bDmg);
          else if (s.def.id === 'forge') forge = Math.max(forge, st.bDmg);
          else beac = Math.max(beac, st.bDmg);
        }
        if (st.bRange) range = Math.max(range, st.bRange);
        if (st.bDetect) detect = true;
        if (st.discount) disc = Math.max(disc, st.discount);
        if (st.cleanse) cleanse = Math.max(cleanse, st.cleanse);
      }
      t.buff = { rate, dmg: cmd * forge * beac, range, detect, discount: disc, cleanse };
    }
  }

  // ---------------------------------------------------------------- main loop
  update(realDt) {
    const dt = Math.min(0.1, realDt);
    const sim = dt * this.speed;
    if (this.isHost) {
      let left = sim;
      while (left > 1e-6) {
        const s = Math.min(left, 1 / 30);
        this.step(s);
        left -= s;
      }
    } else this.netStep(dt, sim);
    if (this.visual) this.render(dt, sim);
  }

  step(dt) {
    this.time += dt;
    // timers
    if (this.timers.length) {
      const due = [];
      this.timers = this.timers.filter((t) => (t.t <= this.time ? (due.push(t), false) : true));
      for (const t of due) t.fn();
    }
    if (this.over) {
      this._stepEnemiesOnly(dt);
      return;
    }
    if (this.state === 'pre') {
      this.timer -= dt;
      if (this.timer <= 0) this.startWave(1);
    } else if (this.state === 'break') {
      this.timer -= dt;
      if (this.timer <= 0) this.startWave(this.wave + 1);
    } else if (this.state === 'wave') {
      while (this.spawnQueue.length && this.spawnQueue[0].t <= this.time) {
        const q = this.spawnQueue.shift();
        this.spawnEnemy(q.unit, { path: q.path, hpMul: q.hpMul, rewardMul: q.rewardMul, quiet: q.quiet, mods: q.mods });
      }
      if (this.autoSkip && !this.spawnQueue.length && this.wave < this.mode.waves && this.waveInfo.kind !== 'boss' && this.enemies.length) {
        this._payWave();
        this.startWave(this.wave + 1);
      }
    }
    // global multipliers
    if (this.rallyT > 0) {
      this.rallyT -= dt;
      if (this.rallyT <= 0) this.rallyMul = 1;
    }
    this.rangeMul = this.debuffRange || 1;
    this.rateMul = (this.debuffRate || 1) * (this.rallyT > 0 ? this.rallyMul : 1);
    this.buffT -= dt;
    if (this.buffT <= 0) {
      this.buffT = 0.25;
      this.computeBuffs();
    }
    // speed auras
    for (const e of this.enemies) e.auraMul = 1;
    for (const e of this.enemies) {
      const sa = e.def.speedAura;
      if (!sa || !e.alive) continue;
      for (const o of this.enemies) {
        if (o.alive && o !== e && o.pos.distanceToSquared(e.pos) < sa.radius * sa.radius) o.auraMul = Math.max(o.auraMul, sa.mul);
      }
    }
    for (const e of this.enemies) if (e.alive) e.step(dt);
    for (const t of this.towers) t.step(dt);
    this._stepTraps(dt);
    this._stepWalls(dt);
    this._cleanup();
    this._checkWaveEnd();
  }

  _stepEnemiesOnly(dt) {
    for (const e of this.enemies) if (e.alive) e.spawnT += dt;
    this._cleanup();
  }

  _cleanup() {
    if (this.enemies.some((e) => !e.alive)) {
      const keep = [];
      for (const e of this.enemies) {
        if (e.alive) keep.push(e);
        else this._removeEnemy(e);
      }
      this.enemies = keep;
    }
  }

  // ---------------------------------------------------------------- rendering
  render(dt, sim) {
    const t = this.time;
    this.world.update(dt, performance.now() / 1000);
    this.projectiles.update(sim);
    this.fx.update(dt);
    const bars = this.bars, blobs = this.blobs;
    bars.begin();
    blobs.begin();
    for (const e of this.enemies) {
      if (!e.view) continue;
      e.updateView(sim, t);
      blobs.push(e.pos.x, e.pos.z, e.size * (e.flying ? 1.4 : 1.9));
      if (!e.boss && (e.hp < e.maxHp - 0.5 || e.shield > 0)) {
        bars.push(e.pos.x, e.pos.y + (e.flying ? 1.4 : 2.0) * e.size + 0.35, e.pos.z, e.hp / e.maxHp, e.maxShield ? e.shield / e.maxShield : 0, 0.9 + e.size * 0.5);
      }
    }
    for (const w of this.walls) {
      if (w.view && w.hp < w.maxHp) bars.push(w.x, 2.4, w.z, w.hp / w.maxHp, 0, 2.2);
    }
    bars.end();
    blobs.end();
    for (const tw of this.towers) tw.updateView(sim, t);
    for (const tr of this.traps) if (tr.view) animate(tr.view, { t });
    for (const w of this.walls) if (w.view) animate(w.view, { t });
    // the Shape Core reacts to remaining health
    const k = this.lives / this.maxLives;
    for (const core of this.world.coreCrystals || []) {
      if (k < 0.3) core.material = toon(0xff8a9a, { emissive: 0xff2a4a, ei: 0.6 + Math.sin(t * 8) * 0.4, flat: true });
      else if (k < 0.6) core.material = toon(0xffd89a, { emissive: 0xffaa2a, ei: 0.7, flat: true });
    }
  }

  // ---------------------------------------------------------------- events (cosmetic + client state)
  handleEvent(ev, remote) {
    const fx = this.fx;
    const vis = this.visual;
    switch (ev.e) {
      case 'tw+': {
        let t = this.towerById.get(ev.id);
        if (remote && !t) t = this._createTower(ev.d, ev.o, ev.x, ev.z, { id: ev.id, level: ev.l, targetMode: ev.tm, skin: ev.sk || null });
        if (t && vis) {
          fx.placeTower(t.pos, t.def.r);
          this.sfx('place', t.pos);
        }
        this.notify('placed', { tower: t, owner: ev.o });
        break;
      }
      case 'twu': {
        const t = this.towerById.get(ev.id);
        if (!t) break;
        if (remote) {
          t.level = ev.l;
          t.refresh();
        }
        if (vis) {
          t.buildView(false);
          fx.upgradeTower(t.pos, t.level >= t.maxLevel ? 0xffd24a : 0x9ff0ff);
          this.sfx('upgrade', t.pos);
        }
        this.notify('upgraded', { tower: t });
        break;
      }
      case 'tw-': {
        const t = this.towerById.get(ev.id);
        if (remote && t) this._removeTower(t);
        this.notify('sold', { id: ev.id });
        break;
      }
      case 'twm': {
        const t = this.towerById.get(ev.id);
        if (t) t.targetMode = ev.tm;
        this.notify('changed', {});
        break;
      }
      case 'f': {
        const t = this.towerById.get(ev.id);
        if (t) t.playFire(ev);
        break;
      }
      case 'ab': {
        const t = this.towerById.get(ev.id);
        if (t) {
          if (remote) t.abilityCd = t.abilityMax;
          this.vfxAbility(t);
        }
        break;
      }
      case 'die': {
        const e = this.enemyById.get(ev.id);
        if (e) {
          if (vis && e.view) {
            fx.deathBurst({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, e.colors, e.size, e.boss || e.mini);
            this.sfx(e.boss || e.mini ? 'bossdie' : 'pop', e.pos);
          }
          if (remote) {
            e.alive = false;
            this._cleanup();
          }
        }
        if (vis && this.localId !== undefined && Math.random() < 0.35) fx.coin({ x: ev.x, y: 1, z: ev.z });
        break;
      }
      case 'leak': {
        const e = this.enemyById.get(ev.id);
        if (remote && e) {
          e.alive = false;
          this._cleanup();
        }
        if (vis) {
          const c = (e ? this.world.coreFor(e.pathIndex) : this.world.core).position;
          fx.explosion({ x: c.x, y: 4, z: c.z }, 0xff4a6a, 0.8);
          fx.addShake(0.25);
          this.engine.flash(0.9, 0.1, 0.15, 0.35);
          this.sfx('leak', c);
        }
        this.notify('leak', { amount: ev.a });
        break;
      }
      case 'wave':
        if (remote) this.wave = ev.w;
        this.notify('wave', { wave: ev.w, kind: ev.k, boss: ev.b, title: ev.t, color: ev.c });
        this.sfx(ev.k === 'boss' ? 'bosswave' : 'wave');
        break;
      case 'clear':
        this.notify('clear', { wave: ev.w, bonus: ev.b });
        break;
      case 'end':
        if (remote) {
          this.over = true;
          this.result = ev.r;
          this.state = ev.r;
        }
        this.notify('end', { result: ev.r, wave: ev.w });
        break;
      case 'cash':
        if (vis && ev.p === this.localId) fx.coin({ x: ev.x, y: 2.5, z: ev.z }, ev.a);
        break;
      case 'mend': {
        const t = this.towerById.get(ev.id);
        if (vis && t) {
          fx.heal(this.world.core.position);
          fx.heal(t.pos);
          fx.number({ x: this.world.core.position.x, y: 5, z: this.world.core.position.z }, '+' + ev.a + ' HP', '#7dff9a', 1.2);
        }
        break;
      }
      case 'debuff':
        if (remote && !this.debuffs.includes(ev.d)) {
          this.debuffs.push(ev.d);
          this._applyDebuffs();
        }
        this.notify('debuff', { id: ev.d });
        break;
      case 'banner':
        this.notify('banner', ev);
        break;
      case 'toast':
        if (ev.p === this.localId) this.notify('toast', { text: ev.text });
        break;
      case 'bossin': {
        const e = this.enemyById.get(ev.id);
        this.notify('boss', { id: ev.id, unit: ev.u });
        if (vis && e) {
          fx.ring(e.pos, 0xff3a3a, 1, 14, 1.2, { y: 0.2, intensity: 2 });
          fx.addShake(0.4);
          this.sfx('bossin', e.pos);
        }
        break;
      }
      case 'summon': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          fx.ring(e.pos, 0xd56cff, 0.5, 4, 0.5, { y: 0.2 });
          fx.spark({ x: e.pos.x, y: 1.5, z: e.pos.z }, 0xd56cff, 14, 6, 0.5, 0.4, 3);
          e.cast('summon', 1.0);
          this.sfx('summon', e.pos);
        }
        break;
      }
      case 'tele': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          fx.telegraph(e.pos, ev.r, ev.d, BOSS_FX[ev.f] || 0xff3a3a);
          e.cast('stomp', ev.d);
          this.sfx('charge', e.pos);
        }
        break;
      }
      case 'stomp': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          const col = BOSS_FX[ev.f] || 0xd9c49a;
          fx.slam(e.pos, ev.r, ev.f === 'stone' ? 0xd9c49a : 0x9a7a5a);
          fx.ring(e.pos, col, 1, ev.r, 0.6, { y: 0.3, intensity: 2.4 });
          fx.ring(e.pos, 0xffffff, 1, ev.r * 1.1, 0.4, { y: 0.4, intensity: 1.6 });
          if (ev.f === 'fire') for (let i = 0; i < 30; i++) fx.fire({ x: e.pos.x + (Math.random() - 0.5) * ev.r * 1.4, y: 0.3, z: e.pos.z + (Math.random() - 0.5) * ev.r * 1.4 }, 1.2);
          if (ev.f === 'time') fx.ring(e.pos, 0x9ff6ff, ev.r, ev.r, 0.8, { grow: false, opacity: 0.6 });
          fx.addShake(0.5);
          this.engine.flash(1, 1, 1, 0.12);
          this.sfx('stomp', e.pos);
        }
        break;
      }
      case 'snipe': {
        const e = this.enemyById.get(ev.id), t = this.towerById.get(ev.t);
        if (vis && e && t) {
          const kind = this.modeId === 'normal' ? 'gear' : this.modeId === 'hard' ? 'fireball' : this.modeId === 'cata' ? 'rock' : 'thorn';
          this.projectiles.spawn({ kind, from: new THREE.Vector3(e.pos.x, e.hitY() + 1, e.pos.z), to: new THREE.Vector3(t.x, 1.5, t.z), time: 0.7, arc: 4, onHit: (p) => fx.explosion(p, 0xffe066, 0.6) });
          e.cast('snipe', 0.8);
          this.sfx('throw', e.pos);
        }
        break;
      }
      case 'tstun': {
        const t = this.towerById.get(ev.id);
        if (t) {
          if (remote) t.stunT = Math.max(t.stunT, ev.d);
          if (vis) fx.spark({ x: t.x, y: 2.5, z: t.z }, 0xffe066, 8, 3, 0.6, 0.4, 3);
        }
        break;
      }
      case 'ward': {
        const t = this.towerById.get(ev.id);
        if (vis && t) fx.ring({ x: t.x, y: 0, z: t.z }, 0xffcf7a, 0.5, 2.5, 0.4, { y: 1.5 });
        break;
      }
      case 'bshield': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          fx.ring(e.pos, 0x9fe8ff, 0.5, 4, 0.6, { y: 1.5, intensity: 2 });
          fx.spark({ x: e.pos.x, y: e.hitY(), z: e.pos.z }, 0x9fe8ff, 16, 5, 0.5, 0.4, 2);
          e.cast('shield', 0.9);
          this.sfx('shield', e.pos);
        }
        break;
      }
      case 'warcry': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          fx.ring(e.pos, 0xff5a4a, 1, ev.r, 0.6, { y: 0.3, intensity: 2 });
          e.cast('roar', 1.0);
          this.sfx('warcry', e.pos);
        }
        break;
      }
      case 'curse': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          const r = Math.min(ev.r, 70);
          fx.ring(e.pos, 0x8a3cff, 1, r, 1.0, { y: 0.3, intensity: 2.2 });
          for (const t of this.towers) if (ev.r >= 99 || Math.hypot(t.x - e.pos.x, t.z - e.pos.z) <= ev.r) fx.spark({ x: t.x, y: 2, z: t.z }, 0x8a3cff, 6, 2, 0.8, 0.4, 0);
          this.engine.flash(0.35, 0.1, 0.6, 0.25);
          e.cast('curse', 1.2);
          this.sfx('curse', e.pos);
        }
        if (remote) for (const t of this.towers) if (ev.r >= 99 || (e && Math.hypot(t.x - e.pos.x, t.z - e.pos.z) <= ev.r)) t.curseT = ev.d;
        this.notify('banner', { text: 'Towers cursed!', sub: 'Fire rate reduced', color: '#b26bff', small: true });
        break;
      }
      case 'harden': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) {
          fx.ring(e.pos, 0xff9a3c, 0.5, 5, 0.6, { y: 1.5, intensity: 2.4 });
          e.cast('shield', 0.9);
          this.sfx('shield', e.pos);
        }
        break;
      }
      case 'mrain': {
        const e = this.enemyById.get(ev.id);
        for (const id of ev.t) {
          const t = this.towerById.get(id);
          if (!vis || !t) continue;
          fx.telegraph(t.pos, 2.5, 1.1, 0xff3a3a);
          const kind = this.modeId === 'cata' ? 'rock' : 'fireball';
          this.projectiles.spawn({ kind, from: new THREE.Vector3(t.x - 6, 30, t.z - 4), to: new THREE.Vector3(t.x, 1, t.z), time: 1.1, onHit: (p) => { fx.explosion(p, 0xff7a1a, 1.2); this.sfx('boom', p); } });
        }
        if (vis && e) e.cast('roar', 1.1);
        break;
      }
      case 'phase': {
        const e = this.enemyById.get(ev.id);
        if (e && remote) e.phase = 2;
        if (vis && e) {
          fx.explosion({ x: e.pos.x, y: e.hitY() + 2, z: e.pos.z }, 0xff3a3a, 2.2);
          fx.ring(e.pos, 0xff3a3a, 1, 20, 1.2, { y: 0.3, intensity: 2.5 });
          this.engine.flash(1, 0.2, 0.2, 0.3);
          this.sfx('bossin', e.pos);
        }
        break;
      }
      case 'eheal': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) this.vfxEnemyHeal(e);
        break;
      }
      case 'eshield': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) this.vfxEnemyShield(e);
        break;
      }
      case 'charge': {
        const e = this.enemyById.get(ev.id);
        if (vis && e) this.vfxCharge(e);
        if (remote && e) e.chargeT = e.def.charge ? e.def.charge.dur : 1;
        break;
      }
      case 'trap+': {
        const tr = remote ? { id: ev.id, x: ev.x, z: ev.z, alive: true } : this.traps.find((x) => x.id === ev.id);
        if (remote) this.traps.push(tr);
        if (vis && tr) {
          tr.view = ev.s === 'tar' ? this._tarView(ev.l) : this._trapView(ev.l);
          tr.view.position.set(ev.x, 0.05, ev.z);
          tr.view.rotation.y = Math.random() * 6;
          this.propGroup.add(tr.view);
          fx.dust(tr.view.position, 4, 0xb26bff);
        }
        break;
      }
      case 'trap-': {
        const tr = this.traps.find((x) => x.id === ev.id) || (this._deadTraps && this._deadTraps[ev.id]);
        if (remote && tr) this._removeTrap(tr, false);
        const p = tr ? { x: tr.x, y: 0.3, z: tr.z } : null;
        if (vis && p) fx.debris(p, [new THREE.Color(0xdfe6f2), new THREE.Color(0x7a5592)], 6, 4, 0.18, 0.8);
        break;
      }
      case 'traph': {
        const tr = this.traps.find((x) => x.id === ev.id);
        if (vis && tr) {
          fx.spark({ x: tr.x, y: 0.4, z: tr.z }, 0xdfe6f2, 5, 4, 0.25, 0.25, 2);
          if (tr.view) tr.view.scale.setScalar(1.25);
        }
        break;
      }
      case 'wall+': {
        let w = remote ? { id: ev.id, x: ev.x, z: ev.z, hp: 1, maxHp: 1, alive: true } : this.walls.find((x) => x.id === ev.id);
        if (remote) this.walls.push(w);
        if (vis && w) {
          w.view = this._wallView(ev.l);
          w.view.position.set(ev.x, 0, ev.z);
          w.view.rotation.y = ev.a;
          this.propGroup.add(w.view);
          fx.dust(w.view.position, 16, 0x8a5a34);
          fx.debris({ x: ev.x, y: 0.5, z: ev.z }, [new THREE.Color(0x5fb84a), new THREE.Color(0x8a5a34)], 10, 5, 0.2, 1);
          this.sfx('wall', w.view.position);
        }
        break;
      }
      case 'wall-': {
        const w = this.walls.find((x) => x.id === ev.id) || this._lastWall;
        if (remote && w) {
          w.alive = false;
          const i = this.walls.indexOf(w);
          if (i >= 0) this.walls.splice(i, 1);
        }
        if (w) this._wallGone(w);
        break;
      }
    }
  }

  _wallGone(w) {
    if (w.view) {
      if (this.visual) {
        this.fx.debris({ x: w.x, y: 0.8, z: w.z }, [new THREE.Color(0x5fb84a), new THREE.Color(0x8a5a34), new THREE.Color(0xe8dccb)], 18, 7, 0.25, 1.2);
        this.fx.dust(w.view.position, 12, 0x8a5a34);
        this.sfx('break', w.view.position);
      }
      this.propGroup.remove(w.view);
      w.view = null;
    }
  }

  // Tar Pitcher pool: a glossy black puddle with simmering bubbles.
  _tarView(L) {
    const g = new THREE.Group();
    const b = new Builder(g, { shadow: false });
    b.p('disc', 0x1a1410, [0, 0.02, 0], 2.6 + L * 0.12, null, { gloss: true });
    b.p('disc', 0x2a2018, [0.2, 0.03, -0.1], 1.7 + L * 0.08, null, { gloss: true });
    for (let i = 0; i < 4; i++) {
      const bub = b.p('hemi', i % 2 ? 0x3a2e22 : 0x241a12, [Math.cos(i * 1.7) * 0.6, 0.02, Math.sin(i * 1.7) * 0.6], 0.22 + (i % 2) * 0.1, null, { gloss: true });
      b.a(bub, 'pulse', { amp: 0.35, sp: 3 + i });
    }
    if (L >= 4) b.p('ring', 0xff7a1a, [0, 0.04, 0], 2.4, null, { glow: 1.6 });
    g.userData.anims = g.userData.anims || [];
    return g;
  }

  _trapView(L) {
    const g = new THREE.Group();
    const b = new Builder(g, { shadow: false });
    const col = L >= 3 ? 0xf2c14e : 0xdfe6f2;
    b.p('oct', 0x7a5592, [0, 0.15, 0], [0.7, 0.3, 0.7], null, { flat: true });
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      b.p('cone', col, [Math.cos(a) * 0.35, 0.3, Math.sin(a) * 0.35], [0.1, 0.45, 0.1], [Math.sin(a) * 30, 0, -Math.cos(a) * 30]);
    }
    b.p('cone', col, [0, 0.45, 0], [0.12, 0.55, 0.12]);
    const gem = b.p('oct', 0xff6bd5, [0, 0.75, 0], 0.15, null, { glow: 2.2 });
    b.a(gem, 'bob', { amp: 0.08, sp: 3 });
    return g;
  }

  _wallView(L) {
    const g = new THREE.Group();
    const b = new Builder(g, { shadow: true });
    const w = PATH_HALF * 2 + 0.6;
    for (let i = 0; i < 7; i++) {
      const x = -w / 2 + (i / 6) * w;
      const h = 1.4 + Math.sin(i * 1.7) * 0.3 + L * 0.12;
      b.p('cyl8', 0x7a5030, [x, h / 2, 0], [0.32, h, 0.32], [0, 0, (i % 2 ? 8 : -8)]);
      b.p('ico1', i % 2 ? 0x5fb84a : 0x4f9e35, [x, h + 0.1, 0], 0.6 + (L >= 2 ? 0.15 : 0));
      for (let k = 0; k < 3; k++) b.p('cone', 0xe8dccb, [x + (k - 1) * 0.15, 0.4 + k * 0.4, (k % 2 ? 0.25 : -0.25)], [0.08, 0.35, 0.08], [k % 2 ? 70 : -70, 0, 0]);
    }
    b.p('box', 0x6a4426, [0, 0.8, 0], [w, 0.25, 0.25]);
    b.p('box', 0x6a4426, [0, 0.35, 0], [w, 0.2, 0.25]);
    if (L >= 3) for (let i = 0; i < 4; i++) b.p('oct', [0xff9ec7, 0xffe066, 0xffffff][i % 3], [-w / 2 + 0.5 + i * (w / 4), 1.9, 0.2], 0.22);
    return g;
  }

  vfxAbility(t) {
    if (!this.visual) return;
    const fx = this.fx;
    const id = t.def.ability && t.def.ability.id;
    if (id === 'rally') {
      for (const o of this.towers) fx.upgradeTower(o.pos, 0xff8a5a);
      fx.ring(t.pos, 0xffd24a, 1, 40, 1.0, { y: 0.3, intensity: 2.5 });
      this.notify('banner', { text: 'RALLY!', sub: 'All towers attack faster', color: '#ffd24a', small: true });
      this.sfx('rally', t.pos);
    } else if (id === 'quake') {
      fx.slam(t.pos, 15, 0xb7b0a2);
      fx.ring(t.pos, 0xffffff, 1, 15, 0.7, { y: 0.3, intensity: 2.4 });
      fx.addShake(0.8);
      this.sfx('stomp', t.pos);
    } else if (id === 'singularity') {
      fx.ring(t.pos, 0xd05cff, t.range, 0.5, 0.8, { y: 0.4, intensity: 2.6 });
      fx.ring(t.pos, 0xd05cff, t.range, t.range, 3, { grow: false, opacity: 0.4 });
      for (let i = 0; i < 40; i++) fx.spark({ x: t.x + (Math.random() - 0.5) * t.range * 2, y: 1, z: t.z + (Math.random() - 0.5) * t.range * 2 }, 0xd05cff, 1, 1, 1, 0.5, 0);
      this.sfx('gravity', t.pos);
    } else if (id === 'starfall') {
      fx.upgradeTower(t.pos, 0xbfaaff);
      this.engine.flash(0.6, 0.5, 1, 0.2);
      this.sfx('cast', t.pos);
    }
  }

  vfxCharge(e) {
    if (!e.castT || e.castT <= 0) e.cast('charge', e.def.charge ? e.def.charge.dur : 1.2);
    if (!this.visual) return;
    this.fx.ring(e.pos, 0xff7a1a, 0.5, 3, 0.4, { y: 0.2 });
    this.fx.dust(e.pos, 8, 0x9a7a5a);
  }
  vfxEnemyHeal(e) {
    if (!e.castT || e.castT <= 0) e.cast('heal', 0.9);
    if (!this.visual) return;
    this.fx.ring(e.pos, 0x7dff9a, 0.5, e.def.heal ? e.def.heal.radius : 5, 0.6, { y: 0.3 });
    this.fx.heal(e.pos);
  }
  vfxEnemyShield(e) {
    if (!e.castT || e.castT <= 0) e.cast('shield', 0.9);
    if (!this.visual) return;
    this.fx.ring(e.pos, 0x9fe8ff, 0.5, e.def.shieldAura ? e.def.shieldAura.radius : 6, 0.6, { y: 0.4, intensity: 2 });
  }

  towerFired(t, payload) {
    payload.e = 'f';
    this.broadcast(payload);
  }

  // ---------------------------------------------------------------- networking
  snapshot() {
    return {
      s: 1,
      w: this.wave,
      st: this.state,
      tm: +this.timer.toFixed(1),
      lv: Math.ceil(this.lives),
      ml: this.maxLives,
      c: this.cash,
      sp: this.speed,
      sv: [...this.skipVotes],
      rl: this.rallyT > 0 ? 1 : 0,
      q: this.spawnQueue.length,
      e: this.enemies.map((e) => [
        e.id, e.def.id, e.pathIndex, +e.dist.toFixed(2), +(e.hp / e.maxHp).toFixed(3), e.maxShield ? +(e.shield / e.maxShield).toFixed(2) : 0,
        (e.stunT > 0 ? 1 : 0) | (e.slowMul < 0.95 ? 2 : 0) | (e.burnT > 0 ? 4 : 0) | (e.holdT > 0 ? 16 : 0) | (e.phase === 2 ? 64 : 0),
        +e.lane.toFixed(2), Math.round(e.maxHp), e.mods || 0,
      ]),
      t: this.towers.map((t) => [t.id, t.aimIds, +t.stunT.toFixed(1), Math.ceil(Math.max(0, t.abilityCd)), +(t.beamT[0] || 0).toFixed(1)]),
      wl: this.walls.map((w) => [w.id, +(w.hp / w.maxHp).toFixed(2)]),
    };
  }

  applySnapshot(s, dtSince) {
    this.wave = s.w;
    this.state = s.st;
    this.timer = s.tm;
    this.lives = s.lv;
    this.maxLives = s.ml;
    this.cash = s.c;
    this.speed = s.sp;
    this.skipVotes = new Set(s.sv);
    this.queueLeft = s.q;
    const seen = new Set();
    const iv = Math.max(0.03, dtSince || 0.08);
    for (const r of s.e) {
      const [id, defId, path, dist, hpf, shf, flags, lane, maxHp, mods] = r;
      seen.add(id);
      let e = this.enemyById.get(id);
      if (!e) {
        if (!ENEMIES[defId]) continue;
        e = this.spawnEnemy(defId, { id, path, dist, lane, hpMul: maxHp / ENEMIES[defId].hp, mods: mods || 0 });
        e.netDist = dist;
        e.dist = dist;
      } else {
        const v = (dist - e.netDist) / iv;
        e.netVel = Math.abs(v) > 40 ? 0 : v * 0.6 + e.netVel * 0.4;
        e.netDist = dist;
      }
      const hp = hpf * e.maxHp;
      if (hp < e.hp - 0.5) e.hitT = 1;
      e.hp = hp;
      e.shield = shf * (e.maxShield || e.maxHp * 0.25);
      if (shf > 0 && !e.maxShield) e.maxShield = e.maxHp * 0.25;
      e.stunT = flags & 1 ? 0.2 : 0;
      e.slowMul = flags & 2 ? 0.6 : 1;
      e.burnT = flags & 4 ? 0.2 : 0;
      e.holdT = flags & 16 ? 0.2 : 0;
      if (flags & 64) e.phase = 2;
    }
    for (const e of this.enemies) if (!seen.has(e.id)) e.alive = false;
    this._cleanup();
    for (const r of s.t) {
      const t = this.towerById.get(r[0]);
      if (!t) continue;
      t.aimIds = r[1];
      t.aim = [];
      t.stunT = r[2];
      t.abilityCd = r[3];
      if (t.def.kind === 'beam') t.beamT[0] = r[4];
    }
    for (const r of s.wl) {
      const w = this.walls.find((x) => x.id === r[0]);
      if (w) w.hp = r[1], (w.maxHp = 1);
    }
    if (!this.boss || !this.boss.alive) this.boss = this.enemies.find((e) => e.boss || e.mini) || null;
  }

  netStep(dt, sim) {
    this.time += sim;
    this.buffT -= dt;
    if (this.buffT <= 0) {
      this.buffT = 0.25;
      this.computeBuffs();
    }
    for (const e of this.enemies) e.netStep(dt);
    for (const t of this.towers) {
      if (t.stunT > 0) t.stunT = Math.max(0, t.stunT - sim);
    }
  }

  // ---------------------------------------------------------------- teardown
  dispose() {
    this.projectiles.dispose();
    this.fx.dispose && this.fx.dispose();
    this.bars && this.bars.dispose();
    this.blobs && this.blobs.dispose();
    this.scene.remove(this.root);
    this.world.dispose();
  }
}
