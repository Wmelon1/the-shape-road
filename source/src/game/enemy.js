// Enemy entity: path movement, status effects, traits, boss abilities and its animated model.
import * as THREE from 'three';
import { ENEMIES } from '../data/enemies.js';
import { buildEnemyModel } from '../models/enemies.js';
import { animate, modelColors } from '../engine/model.js';
import { PATH_HALF } from '../data/maps.js';
import { MOD } from '../data/mods.js';
import { glow } from '../engine/materials.js';

// see-through copies of materials for Cloaked enemies (shared, so a cloaked swarm costs nothing extra)
const cloakMats = new Map();
function cloakMat(m) {
  let c = cloakMats.get(m);
  if (!c) {
    const ud = m.userData;
    m.userData = {};
    c = m.clone();
    m.userData = ud;
    c.onBeforeCompile = m.onBeforeCompile;
    if (m.customProgramCacheKey) c.customProgramCacheKey = m.customProgramCacheKey;
    c.transparent = true;
    c.opacity = 0.38;
    c.depthWrite = false;
    cloakMats.set(m, c);
  }
  return c;
}

const _p = new THREE.Vector3();

// Boss abilities that stun or slow towers (1.5.5: triggered by health quarters, not cooldowns).
const TOWER_ATTACKS = new Set(['stomp', 'snipe', 'meteorRain', 'curse']);

export class Enemy {
  constructor(match, defId, o = {}) {
    const def = ENEMIES[defId];
    this.match = match;
    this.def = def;
    this.id = o.id ?? match.nid();
    this.pathIndex = o.path ?? 0;
    this.path = match.paths[this.pathIndex];
    this.dist = o.dist ?? 0;
    this.lane = o.lane ?? (def.boss || def.mini ? 0 : (match.rand() - 0.5) * PATH_HALF * 0.9);
    const hpMul = o.hpMul ?? 1;
    this.maxHp = Math.max(1, def.hp * hpMul);
    this.hp = this.maxHp;
    this.maxShield = def.shield ? def.shield * hpMul : 0;
    this.shield = this.maxShield;
    this.armor = def.armor || 0;
    this.baseSpeed = def.speed * (o.speedMul ?? 1);
    this.flying = !!def.flying;
    this.stealth = !!def.stealth;
    this.size = def.size || 1;
    // 1.7 modifiers (health doubling for Hulking is already in hpMul)
    this.mods = o.mods || 0;
    if (this.mods & MOD.HULK) this.size *= 1.3;
    if (this.mods & MOD.QUICK) this.baseSpeed *= 1.6;
    if (this.mods & MOD.CLOAK) this.stealth = true;
    this.regen = (def.regen || 0) + (this.mods & MOD.REGEN ? 0.012 : 0);
    this.taunt = !!(this.mods & MOD.TAUNT);
    this.boss = !!def.boss;
    this.mini = !!def.mini;
    this.alive = true;
    this.pos = new THREE.Vector3();
    this.heading = 0;
    this.slowMul = 1; this.slowT = 0;
    this.stunT = 0; this.stunImmune = 0;
    this.holdT = 0;
    this.burnDps = 0; this.burnT = 0; this.burnOwner = null;
    this.shatter = 1; this.shatterT = 0;
    this.strip = 0; this.stripT = 0;
    this.revealT = 0;
    this.auraMul = 1; this.warcryMul = 1; this.warcryT = 0;
    this.chargeT = 0; this.chargeCd = def.charge ? def.charge.cd * (0.5 + match.rand() * 0.5) : 0;
    this.hardenT = 0; this.hardenMul = 1;
    this.pushes = 0;
    this.blocked = null;
    this.phase = 1;
    this.slowImmune = false;
    this.abilities = (def.abilities || []).map((a) => ({ ...a, t: a.cd * (0.4 + match.rand() * 0.4) }));
    this.healCd = def.heal ? def.heal.cd : 0;
    this.shieldCd = def.shieldAura ? def.shieldAura.cd * 0.5 : 0;
    this.summonCd = def.summon ? def.summon.cd : 0;
    this.castT = 0;
    this.castDur = 1;
    this.castKind = '';
    this.dmgAgo = 99;
    this.hitT = 0;
    this.spawnT = 0;
    this.walk = match.rand() * 6;
    this.lastHitBy = null;
    this.reward = Math.round(def.reward * (this.mods & MOD.HULK ? 1.6 : 1) * (this.mods & (MOD.QUICK | MOD.CLOAK | MOD.REGEN | MOD.TAUNT) ? 1.2 : 1));
    this.view = null;
    this.path.sample(this.dist, this.pos, this.lane);
    this.pos.y = this._baseY();
    if (match.visual) this._buildView();
    // network smoothing (clients)
    this.netDist = this.dist;
    this.netVel = 0;
  }

  _baseY() {
    return this.flying ? 2.6 + Math.sin(this.walk * 0.5) * 0.25 : 0;
  }

  hitY() {
    return this.pos.y + (this.flying ? 0 : 0.9 * this.size);
  }

  _buildView() {
    const v = buildEnemyModel(this.def.id, this.def);
    v.scale.setScalar(this.size);
    if (this.mods & MOD.CLOAK) v.traverse((o) => { if (o.isMesh && o.material) o.material = Array.isArray(o.material) ? o.material.map(cloakMat) : cloakMat(o.material); });
    if (this.taunt) {
      // a red beacon over its head: towers can't look away from it
      const mk = new THREE.Group();
      // float just above the top of this enemy's own model
      const bb = new THREE.Box3().setFromObject(v);
      mk.userData.baseY = (bb.isEmpty() ? 2 : bb.max.y / Math.max(0.01, this.size)) + 0.45;
      mk.position.y = mk.userData.baseY;
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), glow(0xff3a3a, 2.6));
      gem.scale.set(1, 1.5, 1);
      mk.add(gem);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.04, 6, 24), glow(0xff6a4a, 2.2));
      ring.rotation.x = Math.PI / 2;
      mk.add(ring);
      mk.userData.ownGeo = true;
      gem.userData.ownGeo = true;
      ring.userData.ownGeo = true;
      v.add(mk);
      this.tauntMark = mk;
    }
    this.view = v;
    this.body = v.userData.body;
    this.colors = modelColors(v);
    this.match.enemyGroup.add(v);
    v.position.copy(this.pos);
  }

  get remaining() {
    return this.path.length - this.dist;
  }

  get progress() {
    return this.dist / this.path.length;
  }

  get targetable() {
    return this.alive && this.spawnT > 0.25;
  }

  speedNow() {
    if (this.stunT > 0 || this.holdT > 0) return 0;
    let s = this.baseSpeed * this.slowMul * this.auraMul * this.warcryMul * this.match.enemySpeedMul;
    if (this.chargeT > 0) s *= this.def.charge.mul;
    return s;
  }

  // ---------------------------------------------------------------- status
  applySlow(mul, dur) {
    if (this.slowImmune) return;
    if (this.boss || this.mini) mul = 1 - (1 - mul) * 0.5;
    if (this.slowT <= 0 || mul < this.slowMul) this.slowMul = mul;
    this.slowT = Math.max(this.slowT, dur);
  }

  // Bosses and minibosses can't be stunned, frozen, pinned or held (1.3).
  get ccImmune() {
    return this.boss || this.mini;
  }

  applyStun(dur) {
    if (this.ccImmune || this.stunImmune > 0 || dur <= 0) return false;
    if (dur > this.stunT) this.stunT = dur;
    return true;
  }

  applyBurn(dps, dur, owner) {
    if (dps > this.burnDps || this.burnT <= 0) {
      this.burnDps = dps;
      this.burnOwner = owner;
    }
    this.burnT = Math.max(this.burnT, dur);
  }

  applyShatter(mul, dur) {
    if (mul > this.shatter || this.shatterT <= 0) this.shatter = Math.max(mul, this.shatterT > 0 ? this.shatter : 1);
    this.shatterT = Math.max(this.shatterT, dur);
  }

  applyStrip(frac, dur) {
    this.strip = Math.max(this.strip, frac);
    this.stripT = Math.max(this.stripT, dur);
  }

  // Returns actual damage dealt
  damage(amount, o = {}) {
    if (!this.alive || amount <= 0) return 0;
    let a = amount * this.shatter * this.hardenMul;
    if (this.flying && o.airMul) a *= o.airMul;
    let dealt = 0;
    if (this.shield > 0) {
      const sm = o.shieldMul || 1;
      const sd = a * sm;
      if (sd <= this.shield) {
        this.shield -= sd;
        dealt = a;
        a = 0;
      } else {
        dealt += this.shield / sm;
        a -= this.shield / sm;
        this.shield = 0;
        if (this.match.visual) this.match.fx.spark(this._fxPos(), 0x9fe8ff, 10, 6, 0.4, 0.35, 2);
      }
    }
    if (a > 0) {
      const armor = Math.max(0, this.armor * (1 - this.strip)) * (1 - (o.ap || 0));
      a *= 1 - armor;
      this.hp -= a;
      dealt += a;
    }
    this.hitT = 1;
    if (o.src) this.dmgAgo = 0;
    if (o.src) {
      this.lastHitBy = o.src;
      o.src.damageDealt += dealt;
      this.match.addDamage(o.src.owner, dealt);
    }
    if (this.match.visual && o.num !== false && this.match.fx.showNumbers && dealt >= 1 && (o.num || Math.random() < 0.35)) {
      this.match.fx.number(this._fxPos(), Math.round(dealt), o.crit ? '#ffd24a' : '#ffffff', o.crit ? 1.2 : 0.85);
    }
    if (this.hp <= 0) this.match.killEnemy(this, o.src);
    else if (this.phase === 1 && this.def.phase2 && this.hp < this.maxHp * 0.5) this._enterPhase2();
    return dealt;
  }

  // Starts an ability pose (drives the model's act animation tracks).
  cast(kind, dur) {
    this.castKind = kind;
    this.castT = dur;
    this.castDur = dur;
  }

  // Bosses may only summon while towers are actively hurting them.
  get underAttack() {
    return this.dmgAgo < 1.5;
  }

  heal(frac) {
    if (!this.alive) return;
    this.hp = Math.min(this.maxHp, this.hp + this.maxHp * frac);
  }

  _fxPos() {
    _p.set(this.pos.x, this.hitY(), this.pos.z);
    return _p;
  }

  _enterPhase2() {
    this.phase = 2;
    const p2 = this.def.phase2;
    if (p2.speed) this.baseSpeed *= p2.speed;
    if (p2.armor !== undefined) this.armor = p2.armor;
    if (p2.slowImmune) {
      this.slowImmune = true;
      this.slowMul = 1;
    }
    if (p2.heal) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * p2.heal);
    if (p2.abilities) this.abilities = p2.abilities.map((a) => ({ ...a, t: 2 + this.match.rand() * 2 }));
    this.match.emit({ e: 'phase', id: this.id });
    this.match.onPhase(this);
  }

  // ---------------------------------------------------------------- simulation (host)
  step(dt) {
    const m = this.match;
    this.spawnT += dt;
    if (this.slowT > 0) { this.slowT -= dt; if (this.slowT <= 0) this.slowMul = 1; }
    if (this.stunT > 0) { this.stunT -= dt; if (this.stunT <= 0) this.stunImmune = 1.0; }
    else if (this.stunImmune > 0) this.stunImmune -= dt;
    if (this.holdT > 0) this.holdT -= dt;
    if (this.shatterT > 0) { this.shatterT -= dt; if (this.shatterT <= 0) this.shatter = 1; }
    if (this.stripT > 0) { this.stripT -= dt; if (this.stripT <= 0) this.strip = 0; }
    if (this.revealT > 0) this.revealT -= dt;
    if (this.warcryT > 0) { this.warcryT -= dt; if (this.warcryT <= 0) this.warcryMul = 1; }
    if (this.hardenT > 0) { this.hardenT -= dt; if (this.hardenT <= 0) this.hardenMul = 1; }
    if (this.castT > 0) this.castT -= dt;
    this.dmgAgo += dt;
    if (this.burnT > 0) {
      this.burnT -= dt;
      this.damage(this.burnDps * dt, { src: this.burnOwner, num: false, ap: 1 });
      if (!this.alive) return;
    }
    const d = this.def;
    if (this.regen && this.burnT <= 0) this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.regen * dt);
    if (d.charge) {
      if (this.chargeT > 0) this.chargeT -= dt;
      else if ((this.chargeCd -= dt) <= 0) {
        this.chargeCd = d.charge.cd;
        this.chargeT = d.charge.dur;
        m.emit({ e: 'charge', id: this.id });
        m.vfxCharge(this);
      }
    }
    if (d.heal && (this.healCd -= dt) <= 0) {
      this.healCd = d.heal.cd;
      let any = false;
      for (const o of m.enemies) {
        if (o === this || !o.alive || o.boss) continue;
        if (o.pos.distanceToSquared(this.pos) < d.heal.radius * d.heal.radius && o.hp < o.maxHp) {
          o.heal(d.heal.amount);
          any = true;
        }
      }
      if (any) {
        m.emit({ e: 'eheal', id: this.id });
        m.vfxEnemyHeal(this);
      }
    }
    if (d.shieldAura && (this.shieldCd -= dt) <= 0) {
      this.shieldCd = d.shieldAura.cd;
      for (const o of m.enemies) {
        if (!o.alive || o.boss) continue;
        if (o.pos.distanceToSquared(this.pos) < d.shieldAura.radius * d.shieldAura.radius) {
          const add = o.maxHp * d.shieldAura.amount;
          o.maxShield = Math.max(o.maxShield, add);
          o.shield = Math.min(o.maxShield, o.shield + add);
        }
      }
      m.emit({ e: 'eshield', id: this.id });
      m.vfxEnemyShield(this);
    }
    if (d.summon && (this.summonCd -= dt) <= 0) {
      this.summonCd = d.summon.cd;
      m.summon(this, d.summon.unit, d.summon.count);
    }
    // 1.5.5: attacks that hit towers fire once per quarter of health lost (75%, 50%, 25%),
    // rotating through the boss's current attack list; summons and self-buffs keep their timers.
    if (this.abilities.length) {
      this.nextQ = this.nextQ || 1;
      while (this.nextQ < 4 && this.hp <= this.maxHp * (1 - this.nextQ * 0.25)) {
        this.nextQ++;
        this.pendingAttacks = (this.pendingAttacks || 0) + 1;
      }
      this.attackGap = Math.max(0, (this.attackGap || 0) - dt);
      if (this.pendingAttacks > 0 && this.attackGap <= 0) {
        const list = this.abilities.filter((a) => TOWER_ATTACKS.has(a.type));
        if (list.length) m.bossAbility(this, list[(this.attackIdx = (this.attackIdx || 0) + 1) % list.length]);
        this.pendingAttacks--;
        this.attackGap = 1.5;
      }
    }
    for (const a of this.abilities) {
      if (TOWER_ATTACKS.has(a.type)) continue;
      a.t -= dt;
      if (a.t <= 0) {
        // summoning waits until the boss is actually under attack
        if (a.type === 'summon' && !this.underAttack) {
          a.t = 0.5;
          continue;
        }
        a.t = a.cd;
        m.bossAbility(this, a);
      }
    }
    // knockback from gravity wells
    if (this.knock && this.knock.t > 0) {
      this.knock.t -= dt;
      this.dist = Math.max(0, this.dist + this.knock.v * dt);
    }
    // movement
    let v = this.speedNow();
    if (!this.flying && v > 0) {
      const wall = m.wallAhead(this);
      if (wall) {
        this.blocked = wall;
        v = 0;
        wall.hit(this, dt);
      } else this.blocked = null;
    }
    this.dist += v * dt;
    this.walk += v * dt * (this.boss ? 1.2 : 2.2) / Math.max(0.6, this.size);
    if (this.dist >= this.path.length) {
      m.leak(this);
      return;
    }
    const ang = this.path.sample(this.dist, this.pos, this.lane);
    this.pos.y = this._baseY();
    this.targetHeading = ang;
  }

  // client side: follow network targets
  netStep(dt) {
    this.spawnT += dt;
    this.netDist += this.netVel * dt;
    this.dist += (this.netDist - this.dist) * Math.min(1, dt * 8);
    if (this.dist > this.path.length) this.dist = this.path.length - 0.01;
    this.walk += Math.abs(this.netVel) * dt * (this.boss ? 1.2 : 2.2) / Math.max(0.6, this.size);
    const ang = this.path.sample(this.dist, this.pos, this.lane);
    this.pos.y = this._baseY();
    this.targetHeading = ang;
    if (this.hitT > 0) this.hitT = Math.max(0, this.hitT - dt * 6);
    if (this.castT > 0) this.castT -= dt;
  }

  // ---------------------------------------------------------------- visuals
  updateView(dt, t) {
    const v = this.view;
    if (!v) return;
    if (this.targetHeading !== undefined) {
      let dh = this.targetHeading - this.heading;
      while (dh > Math.PI) dh -= Math.PI * 2;
      while (dh < -Math.PI) dh += Math.PI * 2;
      this.heading += dh * Math.min(1, dt * 8);
    }
    v.position.copy(this.pos);
    v.rotation.y = this.heading;
    // spawn pop-in
    let s = this.size;
    if (this.spawnT < 0.35) {
      const k = this.spawnT / 0.35;
      s *= 1 - Math.pow(1 - k, 3) * 1.0 + Math.sin(k * Math.PI) * 0.25;
    }
    v.scale.setScalar(Math.max(0.01, s));
    // hit squash
    if (this.hitT > 0) this.hitT = Math.max(0, this.hitT - dt * 7);
    const h = this.hitT;
    // ability pose envelope: stomps wind up then slam, everything else rises and falls
    let act = 0, kind = this.castKind;
    if (this.castT > 0) {
      const k = Math.min(1, 1 - this.castT / this.castDur);
      act = kind === 'stomp' ? (k < 0.82 ? Math.sin((k / 0.82) * Math.PI * 0.5) : 1 - (k - 0.82) / 0.18) : Math.sin(k * Math.PI);
    } else if (this.blocked) {
      kind = 'bash';
      act = Math.max(0, Math.sin(t * 7 + this.id));
    }
    const big = this.boss || this.mini;
    const hop = kind === 'stomp' ? act : act * 0.25;
    this.body.scale.set(1 + h * 0.14 + act * 0.05, 1 - h * 0.12 + act * 0.06, 1 + h * 0.14 + act * 0.05);
    this.body.position.y = hop * (big ? 0.35 : 0.5);
    const stunned = this.stunT > 0 || this.holdT > 0;
    const tt = stunned ? t * 0.15 : t;
    animate(v, { t: tt + this.id * 1.37, walk: this.walk, act, kind, hit: h, p2: this.phase === 2 });
    if (stunned && Math.random() < dt * 6) this.match.fx.stunStars({ x: this.pos.x, y: this.hitY() + this.size, z: this.pos.z });
    if (this.burnT > 0 && Math.random() < dt * 14) this.match.fx.fire({ x: this.pos.x, y: this.hitY(), z: this.pos.z }, 0.5 * this.size);
    if (this.slowMul < 0.95 && Math.random() < dt * 5) this.match.fx.trail({ x: this.pos.x + (Math.random() - 0.5) * this.size, y: this.hitY(), z: this.pos.z + (Math.random() - 0.5) * this.size }, 0x9fe8ff, 0.4, 0.5);
    if (this.chargeT > 0 && Math.random() < dt * 30) this.match.fx.dust(this.pos, 1, 0x9a7a5a);
    if (this.mods & MOD.QUICK && Math.random() < dt * 9) this.match.fx.trail({ x: this.pos.x, y: this.hitY() * 0.7, z: this.pos.z }, 0xffd24a, 0.35, 0.35);
    if (this.mods & MOD.REGEN && this.hp < this.maxHp && Math.random() < dt * 4) this.match.fx.trail({ x: this.pos.x + (Math.random() - 0.5) * this.size, y: this.hitY() + 0.3, z: this.pos.z + (Math.random() - 0.5) * this.size }, 0x7aff7a, 0.35, 0.6);
    if (this.tauntMark) { this.tauntMark.rotation.y += dt * 3; this.tauntMark.position.y = this.tauntMark.userData.baseY + Math.sin(t * 4) * 0.12; }
  }

  disposeView() {
    if (this.view && this.view.parent) this.view.parent.remove(this.view);
    this.view = null;
  }
}
