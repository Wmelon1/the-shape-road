// Projectiles: homing or ballistic, with optional mesh + trail. Logic and visuals share one object so
// the host applies damage on arrival, while LAN clients run the same flight purely cosmetically.
import * as THREE from 'three';
import { G } from '../engine/model.js';
import { glow, toon } from '../engine/materials.js';

const KINDS = {
  pellet: { make: () => mesh(G.capsule, glow(0xfff3a0, 3), [0.09, 0.14, 0.09]), stretch: true, trail: 0xffe066, tsize: 0.22 },
  shell: { make: () => mesh(G.sphere, toon(0x2e333d), 0.42), trail: 0xffa040, tsize: 0.4, smoke: true },
  shard: { make: () => mesh(G.tet, glow(0x7ff6e6, 2.4), 0.36), spin: true, trail: 0x2fd6c1, tsize: 0.3 },
  shardGold: { make: () => mesh(G.tet, glow(0xffd24a, 2.6), 0.4), spin: true, trail: 0xffd24a, tsize: 0.32 },
  flak: { make: () => mesh(G.oct, glow(0xffb347, 2.6), 0.3), trail: 0xffb347, tsize: 0.28 },
  mortar: { make: () => mesh(G.sphere, toon(0x3f4a2a), 0.6), trail: 0xffa040, tsize: 0.45, smoke: true },
  meteor: { make: () => mesh(G.ico1, glow(0xff8a3a, 2.8), 1.1), spin: true, trail: 0xff6a1a, tsize: 1.2, fire: true },
  star: { make: () => mesh(G.star, glow(0xfff6a0, 3), 0.9), spin: true, trail: 0xbfaaff, tsize: 0.9, fire: true },
  spike: { make: () => mesh(G.tet, toon(0xdfe6f2), 0.35), spin: true, trail: 0xb26bff, tsize: 0.2 },
  thorn: { make: () => mesh(G.cone, toon(0x8a5a34), [0.25, 0.7, 0.25]), stretch: true, trail: 0x8fd14f, tsize: 0.35 },
  gear: { make: () => mesh(G.gear6, toon(0xd8a646), 0.8), spin: true, trail: 0xffd24a, tsize: 0.4 },
  rock: { make: () => mesh(G.dod, toon(0xa8a090), 0.9), spin: true, trail: 0x3ff0d0, tsize: 0.5 },
  fireball: { make: () => mesh(G.ico1, glow(0xff7a1a, 3), 0.8), spin: true, trail: 0xff3a1a, tsize: 0.9, fire: true },
  // 1.3
  none: { make: () => new THREE.Object3D(), trail: 0, tsize: 0, invisible: true },
  honey: { make: () => mesh(G.capsule, glow(0xffc23a, 3), [0.08, 0.12, 0.08]), stretch: true, trail: 0xffb020, tsize: 0.2 },
  missile: { make: () => group([[G.capsule, toon(0xe8e4dc), [0.16, 0.3, 0.16], [0, 0, 0]], [G.cone, toon(0xd8473a), [0.17, 0.22, 0.17], [0, 0.32, 0]], [G.sphere, glow(0xffa040, 3), [0.14, 0.14, 0.14], [0, -0.3, 0]]]), stretch: true, trail: 0xffa040, tsize: 0.35, smoke: true },
  saw: { make: () => mesh(G.gear, toon(0xdfe6f2), [0.75, 0.75, 0.5]), spin: true, trail: 0xc8d0e0, tsize: 0.25 },
  sawGold: { make: () => mesh(G.gear, glow(0xffd24a, 1.6), [0.85, 0.85, 0.5]), spin: true, trail: 0xffd24a, tsize: 0.3 },
  nova: { make: () => mesh(G.sphere, glow(0xe0b8ff, 3.2), 0.9), trail: 0xb98cff, tsize: 1.0, fire: false },
  arrow: { make: () => group([[G.cyl8, toon(0x8a5a34), [0.04, 0.9, 0.04], [0, 0, 0]], [G.cone, glow(0xbfe0ff, 2.4), [0.1, 0.22, 0.1], [0, 0.5, 0]]]), stretch: true, trail: 0xbfe0ff, tsize: 0.18 },
  arrowStar: { make: () => group([[G.cyl8, glow(0xffe8a0, 1.6), [0.05, 1.0, 0.05], [0, 0, 0]], [G.star4, glow(0xffffff, 3), [0.3, 0.3, 0.3], [0, 0.55, 0]]]), stretch: true, trail: 0xffd24a, tsize: 0.3 },
  harpoon: { make: () => group([[G.cyl8, toon(0x5a3a22), [0.07, 1.4, 0.07], [0, 0, 0]], [G.cone, toon(0xb8c2d4), [0.2, 0.42, 0.2], [0, 0.85, 0]]]), stretch: true, trail: 0x9a8a7a, tsize: 0.2 },
  kunai: { make: () => mesh(G.blade, toon(0xd8d0ff), [0.35, 0.55, 1.2]), spin: true, trail: 0x9a8cff, tsize: 0.16 },
  icecan: { make: () => mesh(G.cyl, glow(0xbff4ff, 1.6), [0.32, 0.5, 0.32]), spin: true, trail: 0xe8fbff, tsize: 0.35, smoke: true },
  tarblob: { make: () => mesh(G.sphere, toon(0x1a1410), 0.55), spin: true, trail: 0x3a2e22, tsize: 0.35 },
  flask: { make: () => group([[G.sphere, glow(0x8cff6a, 1.8), [0.34, 0.34, 0.34], [0, 0, 0]], [G.cyl8, toon(0xe8e4dc), [0.1, 0.2, 0.1], [0, 0.22, 0]]]), spin: true, trail: 0x8cff6a, tsize: 0.25 },
};

function group(parts) {
  const g = new THREE.Group();
  for (const [geo, mat, s, p] of parts) {
    const m = mesh(geo, mat, s);
    m.position.set(p[0], p[1], p[2]);
    g.add(m);
  }
  return g;
}

function mesh(geo, mat, s) {
  const m = new THREE.Mesh(geo, mat);
  if (typeof s === 'number') m.scale.setScalar(s);
  else m.scale.set(s[0], s[1], s[2]);
  m.castShadow = false;
  return m;
}

const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();

export class Projectiles {
  constructor(scene, fx, visual) {
    this.list = [];
    this.fx = fx;
    this.visual = visual;
    this.group = new THREE.Group();
    if (visual) scene.add(this.group);
    this.pools = {};
    this.scene = scene;
  }

  _get(kind) {
    const pool = this.pools[kind] || (this.pools[kind] = []);
    const m = pool.pop() || KINDS[kind].make();
    m.userData.kind = kind;
    this.group.add(m);
    return m;
  }

  /**
   * opts: kind, from(Vector3), target(Enemy|null), to(Vector3), speed, arc (height), time (fixed flight time), onHit(pos)
   */
  spawn(o) {
    const p = {
      kind: o.kind,
      pos: o.from.clone(),
      start: o.from.clone(),
      target: o.target || null,
      to: (o.to || (o.target ? o.target.pos : o.from)).clone(),
      speed: o.speed || 40,
      arc: o.arc || 0,
      t: 0,
      dur: 0,
      onHit: o.onHit,
      mesh: null,
      trailT: 0,
    };
    if (p.target) p.to.y = p.target.hitY();
    const d = p.start.distanceTo(p.to);
    p.dur = o.time || Math.max(0.05, d / p.speed);
    if (this.visual && KINDS[o.kind]) {
      p.mesh = this._get(o.kind);
      p.mesh.position.copy(p.pos);
    }
    this.list.push(p);
    return p;
  }

  update(dt) {
    const fx = this.fx;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const p = this.list[i];
      p.t += dt;
      if (p.target && p.target.alive) {
        p.to.copy(p.target.pos);
        p.to.y = p.target.hitY();
      }
      const k = Math.min(1, p.t / p.dur);
      const prevX = p.pos.x, prevY = p.pos.y, prevZ = p.pos.z;
      p.pos.lerpVectors(p.start, p.to, k);
      if (p.arc) p.pos.y += Math.sin(k * Math.PI) * p.arc;
      if (p.mesh) {
        const kd = KINDS[p.kind];
        p.mesh.position.copy(p.pos);
        if (kd.spin) {
          p.mesh.rotation.x += dt * 12;
          p.mesh.rotation.y += dt * 9;
        }
        if (kd.stretch) {
          _dir.set(p.pos.x - prevX, p.pos.y - prevY, p.pos.z - prevZ);
          if (_dir.lengthSq() > 1e-6) p.mesh.quaternion.setFromUnitVectors(_up, _dir.normalize());
        }
        p.trailT -= dt;
        if (p.trailT <= 0 && !kd.invisible) {
          p.trailT = 0.016;
          fx.trail(p.pos, kd.trail, kd.tsize, 0.22);
          if (kd.smoke && Math.random() < 0.4) fx.smoke(p.pos, 0xdddddd, 1, 0.5, 0.5, 0.3);
          if (kd.fire) fx.fire(p.pos, kd.tsize);
        }
      }
      if (k >= 1) {
        if (p.onHit) p.onHit(p.to, p.target);
        if (p.mesh) {
          this.group.remove(p.mesh);
          this.pools[p.kind].push(p.mesh);
        }
        this.list.splice(i, 1);
      }
    }
  }

  clear() {
    for (const p of this.list) if (p.mesh) this.group.remove(p.mesh);
    this.list.length = 0;
  }

  dispose() {
    this.clear();
    this.scene.remove(this.group);
  }
}
