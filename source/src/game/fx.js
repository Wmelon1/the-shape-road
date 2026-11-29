// Effects: GPU point particles (additive + normal), physical shape debris, shockwave rings,
// telegraphs, beams, lightning bolts, floating damage numbers and screen shake.
import * as THREE from 'three';
import { G } from '../engine/model.js';
import { toon } from '../engine/materials.js';

const PVERT = /* glsl */ `
attribute float aSize; attribute vec4 aColor; attribute float aShape;
uniform float uScale;
varying vec4 vColor; varying float vShape;
void main(){
  vColor = aColor; vShape = aShape;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uScale / max(0.5, -mv.z), 0.0, 256.0);
  gl_Position = projectionMatrix * mv;
}`;
const PFRAG = /* glsl */ `
varying vec4 vColor; varying float vShape;
void main(){
  vec2 p = gl_PointCoord - 0.5;
  float a = vColor.a;
  if (vShape < 0.5) { float d = length(p); if (d > 0.5) discard; a *= smoothstep(0.5, 0.15, d); }
  else if (vShape < 1.5) { if (length(p) > 0.5) discard; }
  else if (vShape < 2.5) { if (abs(p.x) + abs(p.y) > 0.5) discard; }
  else { float d = min(abs(p.x), abs(p.y)) * 4.0 + length(p) * 0.6; if (d > 0.42) discard; }
  gl_FragColor = vec4(vColor.rgb, a);
}`;

class ParticleSystem {
  constructor(max, blending) {
    this.max = max;
    this.n = 0;
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(max * 3);
    this.col = new Float32Array(max * 4);
    this.size = new Float32Array(max);
    this.shape = new Float32Array(max);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aColor', new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aSize', new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('aShape', new THREE.BufferAttribute(this.shape, 1).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    this.geo = g;
    this.uScale = { value: 300 };
    this.mat = new THREE.ShaderMaterial({
      vertexShader: PVERT,
      fragmentShader: PFRAG,
      uniforms: { uScale: this.uScale },
      transparent: true,
      depthWrite: false,
      blending,
    });
    this.points = new THREE.Points(g, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    // simulation arrays
    this.vel = new Float32Array(max * 3);
    this.c0 = new Float32Array(max * 4);
    this.c1 = new Float32Array(max * 4);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.s0 = new Float32Array(max);
    this.s1 = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.drag = new Float32Array(max);
  }

  emit(x, y, z, vx, vy, vz, life, s0, s1, c0, c1, grav = 0, drag = 0, shape = 0) {
    let i = this.n;
    if (i >= this.max) i = Math.floor(Math.random() * this.max);
    else this.n++;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.vel[i * 3] = vx; this.vel[i * 3 + 1] = vy; this.vel[i * 3 + 2] = vz;
    this.life[i] = 0;
    this.maxLife[i] = life;
    this.s0[i] = s0; this.s1[i] = s1;
    for (let k = 0; k < 4; k++) {
      this.c0[i * 4 + k] = c0[k];
      this.c1[i * 4 + k] = c1[k];
    }
    this.grav[i] = grav;
    this.drag[i] = drag;
    this.shape[i] = shape;
  }

  _kill(i) {
    const j = --this.n;
    if (i === j) return;
    const cp = (arr, w) => { for (let k = 0; k < w; k++) arr[i * w + k] = arr[j * w + k]; };
    cp(this.pos, 3); cp(this.vel, 3); cp(this.c0, 4); cp(this.c1, 4);
    this.life[i] = this.life[j]; this.maxLife[i] = this.maxLife[j];
    this.s0[i] = this.s0[j]; this.s1[i] = this.s1[j];
    this.grav[i] = this.grav[j]; this.drag[i] = this.drag[j]; this.shape[i] = this.shape[j];
  }

  update(dt) {
    for (let i = 0; i < this.n; i++) {
      this.life[i] += dt;
      if (this.life[i] >= this.maxLife[i]) {
        this._kill(i);
        i--;
        continue;
      }
      const t = this.life[i] / this.maxLife[i];
      const d = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i * 3] *= d;
      this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * d - this.grav[i] * dt;
      this.vel[i * 3 + 2] *= d;
      this.pos[i * 3] += this.vel[i * 3] * dt;
      this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt;
      this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      if (this.pos[i * 3 + 1] < 0.02 && this.grav[i] > 0) {
        this.pos[i * 3 + 1] = 0.02;
        this.vel[i * 3 + 1] *= -0.3;
      }
      for (let k = 0; k < 4; k++) this.col[i * 4 + k] = this.c0[i * 4 + k] + (this.c1[i * 4 + k] - this.c0[i * 4 + k]) * t;
      this.size[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
    }
    const g = this.geo;
    g.setDrawRange(0, this.n);
    g.attributes.position.needsUpdate = true;
    g.attributes.aColor.needsUpdate = true;
    g.attributes.aSize.needsUpdate = true;
    g.attributes.aShape.needsUpdate = true;
  }
}

class Debris {
  constructor(max, geo) {
    this.max = max;
    this.n = 0;
    this.mesh = new THREE.InstancedMesh(geo, toon(0xffffff), max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.setColorAt(0, new THREE.Color(1, 1, 1));
    this.mesh.instanceColor.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = false;
    this.items = [];
    for (let i = 0; i < max; i++) this.items.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), r: new THREE.Euler(), w: new THREE.Vector3(), s: 1, life: 0, max: 1, c: new THREE.Color(), rest: 0 });
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._s = new THREE.Vector3();
  }
  emit(p, v, s, color, life) {
    let i = this.n < this.max ? this.n++ : Math.floor(Math.random() * this.max);
    const it = this.items[i];
    it.p.copy(p);
    it.v.copy(v);
    it.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    it.w.set((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    it.s = s;
    it.life = 0;
    it.max = life;
    it.c.copy(color);
    it.rest = 0;
  }
  update(dt) {
    const it = this.items;
    for (let i = 0; i < this.n; i++) {
      const o = it[i];
      o.life += dt;
      if (o.life >= o.max) {
        const last = it[--this.n];
        it[this.n] = o;
        it[i] = last;
        i--;
        continue;
      }
      o.v.y -= 22 * dt;
      o.p.addScaledVector(o.v, dt);
      if (o.p.y < o.s * 0.5) {
        o.p.y = o.s * 0.5;
        o.v.y *= -0.35;
        o.v.x *= 0.6;
        o.v.z *= 0.6;
        o.w.multiplyScalar(0.6);
      }
      o.r.x += o.w.x * dt;
      o.r.y += o.w.y * dt;
      o.r.z += o.w.z * dt;
      const k = o.life > o.max - 0.35 ? (o.max - o.life) / 0.35 : 1;
      this._q.setFromEuler(o.r);
      this._s.setScalar(o.s * Math.max(0.001, k));
      this._m.compose(o.p, this._q, this._s);
      this.mesh.setMatrixAt(i, this._m);
      this.mesh.setColorAt(i, o.c);
    }
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

const C = (hex, a = 1, mul = 1) => {
  const c = new THREE.Color(hex);
  return [c.r * mul, c.g * mul, c.b * mul, a];
};

export class FX {
  constructor(scene, engine, camera) {
    this.scene = scene;
    this.engine = engine;
    this.camera = camera;
    this.group = new THREE.Group();
    this.group.name = 'fx';
    scene.add(this.group);
    this.add = new ParticleSystem(9000, THREE.AdditiveBlending);
    this.norm = new ParticleSystem(5000, THREE.NormalBlending);
    this.group.add(this.norm.points, this.add.points);
    this.cubes = new Debris(500, G.box);
    this.tets = new Debris(350, G.tet);
    this.group.add(this.cubes.mesh, this.tets.mesh);
    this.rings = [];
    this.beams = [];
    this.bolts = [];
    this.shake = 0;
    this.time = 0;
    this.quality = 1;
    this._ringPool = [];
    this._beamPool = [];
    this._segPool = [];
    this._v = new THREE.Vector3();
    this._v2 = new THREE.Vector3();
    this.numbers = [];
    this.showNumbers = true;
    this.numLayer = null;
    if (typeof document !== 'undefined') {
      this.numLayer = document.createElement('div');
      this.numLayer.className = 'dmg-layer';
      document.getElementById('ui')?.appendChild(this.numLayer);
      this._numPool = [];
    }
  }

  setScale(lowH, fov) {
    const s = lowH / (2 * Math.tan((fov * Math.PI) / 360));
    this.add.uScale.value = s;
    this.norm.uScale.value = s;
  }

  // ----------------------------------------------------------- primitives
  spark(p, color, n = 8, speed = 6, life = 0.4, size = 0.35, shape = 0) {
    n = Math.ceil(n * this.quality);
    const c0 = C(color, 1, 2.2), c1 = C(color, 0, 1.2);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, u = Math.random() * 2 - 1;
      const r = Math.sqrt(1 - u * u);
      const s = speed * (0.4 + Math.random() * 0.8);
      this.add.emit(p.x, p.y, p.z, Math.cos(a) * r * s, u * s + speed * 0.3, Math.sin(a) * r * s, life * (0.6 + Math.random() * 0.6), size, size * 0.2, c0, c1, 9, 2, shape);
    }
  }

  glowPuff(p, color, size = 2, life = 0.3) {
    this.add.emit(p.x, p.y, p.z, 0, 0, 0, life, size * 0.5, size, C(color, 0.9, 2.5), C(color, 0, 1.5), 0, 0, 0);
  }

  smoke(p, color = 0xffffff, n = 6, size = 1.2, life = 1.0, rise = 1.5) {
    n = Math.ceil(n * this.quality);
    for (let i = 0; i < n; i++) {
      this.norm.emit(
        p.x + (Math.random() - 0.5) * 0.6, p.y, p.z + (Math.random() - 0.5) * 0.6,
        (Math.random() - 0.5) * 2, rise * (0.5 + Math.random()), (Math.random() - 0.5) * 2,
        life * (0.7 + Math.random() * 0.6), size * 0.6, size * 1.6, C(color, 0.75), C(color, 0), -0.5, 2.5, 1
      );
    }
  }

  dust(p, n = 8, color = 0xd9c49a) {
    n = Math.ceil(n * this.quality);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = 2 + Math.random() * 3;
      this.norm.emit(p.x, 0.15, p.z, Math.cos(a) * s, 0.6 + Math.random(), Math.sin(a) * s, 0.6 + Math.random() * 0.4, 0.7, 1.6, C(color, 0.8), C(color, 0), 0, 3.5, 1);
    }
  }

  debris(p, colors, n = 10, speed = 7, size = 0.28, life = 1.4) {
    n = Math.ceil(n * this.quality);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = speed * (0.3 + Math.random() * 0.8);
      this._v.set(Math.cos(a) * s, 4 + Math.random() * speed, Math.sin(a) * s);
      const pool = i % 3 === 0 ? this.tets : this.cubes;
      pool.emit(p, this._v, size * (0.6 + Math.random() * 0.8), colors[i % colors.length], life * (0.7 + Math.random() * 0.5));
    }
  }

  ring(p, color, r0 = 0.5, r1 = 4, dur = 0.45, opts = {}) {
    let m = this._ringPool.pop();
    if (!m) {
      m = new THREE.Mesh(opts.thick ? G.disc : G.ring, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.renderOrder = 4;
    }
    m.geometry = opts.disc ? G.disc : G.ring;
    m.material.blending = opts.normal ? THREE.NormalBlending : THREE.AdditiveBlending;
    m.material.color.set(color).multiplyScalar(opts.normal ? 1 : opts.intensity ?? 2);
    m.material.opacity = 1;
    m.position.set(p.x, (opts.y ?? 0.12) + (p.y > 1 && opts.air ? p.y : 0), p.z);
    m.rotation.set(0, 0, 0);
    if (opts.vertical) m.rotation.x = Math.PI / 2;
    m.scale.setScalar(r0 * 2);
    this.group.add(m);
    this.rings.push({ m, r0, r1, t: 0, dur, op: opts.opacity ?? 1, grow: opts.grow ?? true, hold: !!opts.hold });
    return m;
  }

  // Boss telegraph: a warning disc that fills over `dur` seconds.
  telegraph(p, radius, dur, color = 0xff3a3a) {
    const outer = this.ring(p, color, radius, radius, dur, { opacity: 0.9, grow: false, intensity: 1.6, y: 0.15 });
    const fill = this.ring(p, color, 0.1, radius, dur, { disc: true, opacity: 0.28, intensity: 1.2, y: 0.13 });
    return [outer, fill];
  }

  beam(a, b, color, width = 0.18, life = 0.08) {
    let m = this._beamPool.pop();
    if (!m) {
      const geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8, 1, true);
      geo.translate(0, 0.5, 0);
      geo.rotateX(Math.PI / 2);
      m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.renderOrder = 6;
    }
    m.material.color.set(color).multiplyScalar(3);
    m.material.opacity = 1;
    m.position.copy(a);
    const len = a.distanceTo(b);
    m.scale.set(width, width, Math.max(0.01, len));
    m.lookAt(b);
    this.group.add(m);
    this.beams.push({ m, t: 0, life, w: width });
    return m;
  }

  bolt(a, b, color = 0x9fe8ff, life = 0.18, width = 0.12, segs = 7) {
    const pts = [a.clone()];
    for (let i = 1; i < segs; i++) {
      const t = i / segs;
      const p = a.clone().lerp(b, t);
      const j = 0.6 * Math.sin(t * Math.PI);
      p.x += (Math.random() - 0.5) * j * 2;
      p.y += (Math.random() - 0.5) * j * 1.5;
      p.z += (Math.random() - 0.5) * j * 2;
      pts.push(p);
    }
    pts.push(b.clone());
    for (let i = 0; i < pts.length - 1; i++) this.beam(pts[i], pts[i + 1], color, width * (i % 2 ? 1 : 1.4), life);
    this.glowPuff(b, color, 1.6, 0.2);
  }

  // ----------------------------------------------------------- composite effects
  explosion(p, color = 0xff9a3c, scale = 1) {
    this.glowPuff(p, 0xffffff, 3.2 * scale, 0.12);
    this.glowPuff(p, color, 5.5 * scale, 0.32);
    this.spark(p, color, 18 * scale, 9 * scale, 0.5, 0.45 * scale, 2);
    this.spark(p, 0xfff3c0, 10 * scale, 6 * scale, 0.35, 0.3, 3);
    this.smoke({ x: p.x, y: p.y + 0.3, z: p.z }, 0x7a6a62, 7 * scale, 1.6 * scale, 1.1, 2.5);
    this.ring(p, color, 0.4, 3.5 * scale, 0.4, { y: 0.15 });
    this.debris(p, [new THREE.Color(0x5a5048), new THREE.Color(0x8a7a6a)], 5 * scale, 6, 0.22, 1);
    this.addShake(0.12 * scale);
  }

  frostBurst(p, r) {
    this.ring(p, 0x9fe8ff, 0.5, r, 0.55, { y: 0.2, intensity: 1.6 });
    for (let i = 0; i < 24 * this.quality; i++) {
      const a = (i / 24) * Math.PI * 2;
      const s = r * 1.6;
      this.add.emit(p.x, 0.5, p.z, Math.cos(a) * s, 0.5, Math.sin(a) * s, 0.55, 0.5, 0.1, C(0xcff6ff, 1, 2), C(0x9fe8ff, 0, 1), 0, 2.2, 2);
    }
  }

  slam(p, r, color = 0xd9c49a) {
    this.ring(p, 0xffffff, 0.5, r, 0.35, { y: 0.18, intensity: 1.8 });
    this.ring(p, color, 0.3, r * 0.8, 0.6, { y: 0.14, normal: true, opacity: 0.6 });
    this.dust(p, 16, color);
    this.debris(p, [new THREE.Color(0x9a9488), new THREE.Color(0xb7b0a2), new THREE.Color(0x6e9b45)], 8, 6, 0.25, 1.1);
    this.addShake(0.15);
  }

  deathBurst(p, colors, size = 1, boss = false) {
    const c = colors[0];
    const hex = c.getHex();
    this.glowPuff(p, 0xffffff, 2.4 * size, 0.12);
    this.spark(p, hex, 10 + 6 * size, 6 * size, 0.45, 0.35 * size, 2);
    this.debris(p, colors, Math.min(40, 6 + 5 * size * (boss ? 3 : 1)), 5 + size * 2, 0.22 * Math.sqrt(size) + 0.06, 1.2 + (boss ? 1 : 0));
    this.ring(p, hex, 0.3, 1.6 * size + 0.8, 0.35, { y: 0.12, intensity: 1.4 });
    if (boss) {
      this.explosion(p, 0xffd24a, 2.4);
      this.ring(p, 0xffffff, 1, 18, 1.2, { y: 0.2, intensity: 2.4 });
      this.addShake(0.6);
    }
  }

  coin(p, amount) {
    this.spark(p, 0xffd24a, 6, 3, 0.6, 0.3, 3);
    if (amount) this.number(p, '+$' + amount, '#ffd24a', 0.9);
  }

  heal(p) {
    for (let i = 0; i < 10 * this.quality; i++) {
      this.add.emit(p.x + (Math.random() - 0.5) * 1.6, p.y + Math.random(), p.z + (Math.random() - 0.5) * 1.6, 0, 2 + Math.random() * 2, 0, 0.8, 0.45, 0.1, C(0x7dff9a, 1, 2), C(0x7dff9a, 0, 1), 0, 1, 3);
    }
  }

  placeTower(p, r) {
    this.ring(p, 0xffffff, 0.3, r * 2.4, 0.45, { y: 0.15, intensity: 1.6 });
    this.dust(p, 14, 0xe8dcc0);
    this.spark({ x: p.x, y: 0.6, z: p.z }, 0xfff3c0, 12, 6, 0.5, 0.3, 3);
  }

  upgradeTower(p, color = 0xffd24a) {
    for (let i = 0; i < 36 * this.quality; i++) {
      const a = (i / 36) * Math.PI * 6;
      const r = 1.6;
      this.add.emit(p.x + Math.cos(a) * r, 0.3 + (i / 36) * 3, p.z + Math.sin(a) * r, -Math.cos(a) * 1.2, 2.5, -Math.sin(a) * 1.2, 0.7, 0.45, 0.1, C(color, 1, 2.2), C(0xffffff, 0, 1), 0, 1.5, 3);
    }
    this.ring(p, color, 0.4, 3.2, 0.5, { y: 0.15, intensity: 2 });
    this.glowPuff({ x: p.x, y: 1.5, z: p.z }, color, 4, 0.35);
  }

  sellTower(p, colors) {
    this.debris({ x: p.x, y: 1.2, z: p.z }, colors, 16, 6, 0.3, 1.2);
    this.coin({ x: p.x, y: 2, z: p.z });
    this.dust(p, 10);
  }

  stunStars(p) {
    this.add.emit(p.x + (Math.random() - 0.5), p.y, p.z + (Math.random() - 0.5), 0, 0.6, 0, 0.5, 0.5, 0.2, C(0xffe066, 1, 2), C(0xffe066, 0, 1), 0, 0, 3);
  }

  trail(p, color, size = 0.3, life = 0.25) {
    this.add.emit(p.x, p.y, p.z, 0, 0, 0, life, size, 0.02, C(color, 0.8, 1.8), C(color, 0, 1), 0, 0, 0);
  }

  fire(p, size = 0.6) {
    this.add.emit(p.x + (Math.random() - 0.5) * 0.4, p.y, p.z + (Math.random() - 0.5) * 0.4, 0, 1.5 + Math.random(), 0, 0.45, size, 0.05, C(0xffb347, 1, 2.4), C(0xff3a1a, 0, 1.4), -1, 1, 0);
  }

  number(p, text, color = '#ffffff', scale = 1) {
    if (!this.numLayer || !this.showNumbers) return;
    if (this.numbers.length > 40) return;
    let el = this._numPool.pop();
    if (!el) {
      el = document.createElement('div');
      el.className = 'dmg-num';
      this.numLayer.appendChild(el);
    }
    el.textContent = text;
    el.style.color = color;
    el.style.display = 'block';
    el.style.fontSize = Math.round(15 * scale) + 'px';
    this.numbers.push({ el, p: new THREE.Vector3(p.x + (Math.random() - 0.5) * 0.6, p.y + 1.2, p.z), t: 0, life: 0.85 });
  }

  addShake(a) {
    this.shake = Math.min(1.2, this.shake + a);
  }

  // ----------------------------------------------------------- update
  update(dt) {
    this.time += dt;
    this.add.update(dt);
    this.norm.update(dt);
    this.cubes.update(dt);
    this.tets.update(dt);
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.t += dt;
      const k = Math.min(1, r.t / r.dur);
      const e = 1 - Math.pow(1 - k, 3);
      const rad = r.grow ? r.r0 + (r.r1 - r.r0) * e : r.r1;
      r.m.scale.setScalar(rad * 2);
      r.m.material.opacity = r.grow ? r.op * (1 - k) : r.op * (0.5 + 0.5 * Math.sin(r.t * 20));
      if (k >= 1) {
        this.group.remove(r.m);
        this._ringPool.push(r.m);
        this.rings.splice(i, 1);
      }
    }
    for (let i = this.beams.length - 1; i >= 0; i--) {
      const b = this.beams[i];
      b.t += dt;
      const k = b.t / b.life;
      b.m.material.opacity = 1 - k;
      if (k >= 1) {
        this.group.remove(b.m);
        this._beamPool.push(b.m);
        this.beams.splice(i, 1);
      }
    }
    if (this.numLayer) {
      const out = { x: 0, y: 0, z: 0 };
      for (let i = this.numbers.length - 1; i >= 0; i--) {
        const n = this.numbers[i];
        n.t += dt;
        if (n.t >= n.life) {
          n.el.style.display = 'none';
          this._numPool.push(n.el);
          this.numbers.splice(i, 1);
          continue;
        }
        n.p.y += dt * 1.8;
        this.engine.worldToScreen(n.p, this.camera, out);
        const k = n.t / n.life;
        const pop = k < 0.15 ? 0.6 + k * 4 : 1.2 - k * 0.3;
        n.el.style.transform = `translate(${out.x.toFixed(1)}px, ${out.y.toFixed(1)}px) translate(-50%,-50%) scale(${pop.toFixed(2)})`;
        n.el.style.opacity = String(k > 0.7 ? (1 - k) / 0.3 : 1);
      }
    }
    this.shake = Math.max(0, this.shake - dt * 2.2);
  }

  clear() {
    this.add.n = 0;
    this.norm.n = 0;
    this.cubes.n = 0;
    this.tets.n = 0;
    for (const r of this.rings) this.group.remove(r.m);
    for (const b of this.beams) this.group.remove(b.m);
    this.rings.length = 0;
    this.beams.length = 0;
    for (const n of this.numbers) n.el.style.display = 'none';
    this.numbers.length = 0;
  }

  dispose() {
    this.clear();
    this.scene.remove(this.group);
    if (this.numLayer) this.numLayer.remove();
  }
}

// No-op stand-in used by the headless balance simulator.
export class NullFX {
  constructor() {
    return new Proxy(this, { get: (t, k) => (k in t ? t[k] : () => {}) });
  }
}
