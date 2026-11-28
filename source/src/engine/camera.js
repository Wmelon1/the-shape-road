// Cameras: the default top-down overview (pan / zoom / rotate) and a free-fly camera.
import * as THREE from 'three';

export class CameraRig {
  constructor(camera, dom) {
    this.camera = camera;
    this.dom = dom;
    this.mode = 'top';
    this.target = new THREE.Vector3(0, 0, 2);
    this.goal = this.target.clone();
    this.dist = 86;
    this.goalDist = 86;
    this.yaw = 0;
    this.goalYaw = 0;
    this.pitch = 0.98;
    this.bounds = { minX: -50, maxX: 50, minZ: -36, maxZ: 36 };
    this.keys = new Set();
    this.free = { pos: new THREE.Vector3(0, 30, 50), yaw: 0, pitch: -0.5, speed: 26 };
    this.looking = false;
    this.dragging = false;
    this.sens = 1;
    this.edgePan = false;
    this.mouse = { x: 0, y: 0, inside: false };
    this.enabled = true;
    this.shakeOff = new THREE.Vector3();
    this.orbit = null; // menu attract orbit
    this._bind();
  }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      this.keys.add(e.code);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
    const c = this.dom;
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    c.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      if (e.button === 2 || e.button === 1) {
        if (this.mode === 'free') this.looking = true;
        else this.dragging = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      }
    });
    window.addEventListener('pointerup', (e) => {
      if (e.button === 2 || e.button === 1) {
        this.looking = false;
        this.dragging = false;
      }
    });
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      const dx = e.clientX - (this.lastX ?? e.clientX), dy = e.clientY - (this.lastY ?? e.clientY);
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      if (!this.enabled) return;
      if (this.looking) {
        this.free.yaw -= dx * 0.004 * this.sens;
        this.free.pitch = Math.max(-1.45, Math.min(1.45, this.free.pitch - dy * 0.004 * this.sens));
      } else if (this.dragging) {
        const k = (this.dist / 900) * this.sens;
        const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
        this.goal.x -= (dx * cy + dy * sy) * k * 1.4;
        this.goal.z -= (-dx * sy + dy * cy) * k * 1.4;
        this._clamp();
      }
    });
    c.addEventListener(
      'wheel',
      (e) => {
        if (!this.enabled) return;
        if (this.mode === 'free') this.free.speed = Math.max(6, Math.min(90, this.free.speed * (e.deltaY > 0 ? 0.88 : 1.14)));
        else this.goalDist = Math.max(26, Math.min(120, this.goalDist * (e.deltaY > 0 ? 1.1 : 0.9)));
      },
      { passive: true }
    );
    c.addEventListener('pointerenter', () => (this.mouse.inside = true));
    c.addEventListener('pointerleave', () => (this.mouse.inside = false));
  }

  _clamp() {
    const b = this.bounds;
    this.goal.x = Math.max(b.minX, Math.min(b.maxX, this.goal.x));
    this.goal.z = Math.max(b.minZ, Math.min(b.maxZ, this.goal.z));
  }

  setMode(m) {
    if (m === this.mode) return;
    if (m === 'free') {
      this.free.pos.copy(this.camera.position);
      const d = new THREE.Vector3();
      this.camera.getWorldDirection(d);
      this.free.yaw = Math.atan2(-d.x, -d.z);
      this.free.pitch = Math.asin(Math.max(-1, Math.min(1, d.y)));
    }
    this.mode = m;
  }

  toggle() {
    this.setMode(this.mode === 'top' ? 'free' : 'top');
    return this.mode;
  }

  reset() {
    this.goal.set(0, 0, 2);
    this.goalDist = 86;
    this.goalYaw = 0;
  }

  focus(x, z) {
    this.goal.set(x, 0, z);
    this._clamp();
  }

  update(dt, shake = 0, typing = false) {
    const cam = this.camera;
    const k = this.keys;
    if (this.orbit) {
      const o = this.orbit;
      o.a += dt * o.speed;
      cam.position.set(o.cx + Math.sin(o.a) * o.r, o.h, o.cz + Math.cos(o.a) * o.r);
      cam.lookAt(o.cx, o.ly ?? 0, o.cz);
      cam.fov = o.fov || 45;
      cam.updateProjectionMatrix();
      return;
    }
    const move = !typing && this.enabled;
    if (this.mode === 'top') {
      const sp = this.dist * 0.9 * dt * this.sens;
      let mx = 0, mz = 0;
      if (move) {
        if (k.has('KeyW') || k.has('ArrowUp')) mz -= 1;
        if (k.has('KeyS') || k.has('ArrowDown')) mz += 1;
        if (k.has('KeyA') || k.has('ArrowLeft')) mx -= 1;
        if (k.has('KeyD') || k.has('ArrowRight')) mx += 1;
        if (k.has('KeyQ')) this.goalYaw += dt * 1.6;
        if (k.has('KeyE')) this.goalYaw -= dt * 1.6;
        if (this.edgePan && this.mouse.inside) {
          const m = 14;
          if (this.mouse.x < m) mx -= 1;
          if (this.mouse.x > window.innerWidth - m) mx += 1;
          if (this.mouse.y < m) mz -= 1;
          if (this.mouse.y > window.innerHeight - m) mz += 1;
        }
      }
      if (mx || mz) {
        const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
        this.goal.x += (mx * cy + mz * sy) * sp;
        this.goal.z += (-mx * sy + mz * cy) * sp;
        this._clamp();
      }
      const lerp = 1 - Math.pow(0.0008, dt);
      this.target.lerp(this.goal, lerp);
      this.dist += (this.goalDist - this.dist) * lerp;
      this.yaw += (this.goalYaw - this.yaw) * lerp;
      const p = this.pitch;
      cam.position.set(
        this.target.x + Math.sin(this.yaw) * Math.cos(p) * this.dist,
        this.target.y + Math.sin(p) * this.dist,
        this.target.z + Math.cos(this.yaw) * Math.cos(p) * this.dist
      );
      cam.fov = 40;
    } else {
      const f = this.free;
      const fwd = new THREE.Vector3(-Math.sin(f.yaw) * Math.cos(f.pitch), Math.sin(f.pitch), -Math.cos(f.yaw) * Math.cos(f.pitch));
      const right = new THREE.Vector3(Math.cos(f.yaw), 0, -Math.sin(f.yaw));
      const v = new THREE.Vector3();
      if (move) {
        if (k.has('KeyW') || k.has('ArrowUp')) v.add(fwd);
        if (k.has('KeyS') || k.has('ArrowDown')) v.sub(fwd);
        if (k.has('KeyD') || k.has('ArrowRight')) v.add(right);
        if (k.has('KeyA') || k.has('ArrowLeft')) v.sub(right);
        if (k.has('Space') || k.has('KeyE')) v.y += 1;
        if (k.has('ShiftLeft') || k.has('KeyQ')) v.y -= 1;
      }
      if (v.lengthSq()) f.pos.addScaledVector(v.normalize(), f.speed * dt * (k.has('ControlLeft') ? 2.5 : 1));
      f.pos.y = Math.max(0.8, Math.min(220, f.pos.y));
      cam.position.copy(f.pos);
      cam.fov = 55;
      this.target.copy(f.pos).addScaledVector(fwd, 30);
    }
    if (shake > 0) {
      const s = shake * shake * 1.2;
      this.shakeOff.set((Math.random() - 0.5) * s, (Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
      cam.position.add(this.shakeOff);
    }
    if (this.mode === 'top') cam.lookAt(this.target.x + this.shakeOff.x * 0.5, this.target.y, this.target.z + this.shakeOff.z * 0.5);
    else cam.lookAt(this.target);
    this.shakeOff.set(0, 0, 0);
    cam.updateProjectionMatrix();
  }
}
