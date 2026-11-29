// Instanced billboard health bars + blob shadows (one draw call each).
import * as THREE from 'three';

const BAR_VERT = /* glsl */ `
attribute vec3 iPos; attribute vec3 iData; // hp, shield, width
varying vec2 vUv; varying vec3 vData;
void main(){
  vUv = uv; vData = iData;
  vec3 right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]);
  vec3 up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  vec3 p = iPos + right * position.x * iData.z + up * position.y * 0.22;
  gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
}`;
const BAR_FRAG = /* glsl */ `
varying vec2 vUv; varying vec3 vData;
void main(){
  vec2 px = vUv;
  float border = step(px.x, 0.04) + step(0.96, px.x) + step(px.y, 0.16) + step(0.84, px.y);
  vec3 col = vec3(0.08, 0.07, 0.12);
  float hp = vData.x;
  vec3 hc = mix(vec3(1.0, 0.25, 0.2), vec3(0.45, 1.0, 0.35), smoothstep(0.15, 0.7, hp));
  if (px.x < hp) col = hc * 1.15;
  if (vData.y > 0.0 && px.y > 0.55 && px.x < vData.y) col = vec3(0.4, 0.85, 1.4);
  if (border > 0.0) col = vec3(0.05, 0.04, 0.08);
  gl_FragColor = vec4(col, 1.0);
}`;

export class HealthBars {
  constructor(scene, max = 600) {
    this.max = max;
    const base = new THREE.PlaneGeometry(1, 1);
    const g = new THREE.InstancedBufferGeometry();
    g.setIndex(base.index);
    g.setAttribute('position', base.getAttribute('position'));
    g.setAttribute('uv', base.getAttribute('uv'));
    this.pos = new Float32Array(max * 3);
    this.data = new Float32Array(max * 3);
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('iData', new THREE.InstancedBufferAttribute(this.data, 3).setUsage(THREE.DynamicDrawUsage));
    g.instanceCount = 0;
    this.geo = g;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: BAR_VERT, fragmentShader: BAR_FRAG, depthTest: false, depthWrite: false, transparent: true }));
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 20;
    scene.add(this.mesh);
    this.n = 0;
  }
  begin() {
    this.n = 0;
  }
  push(x, y, z, hp, shield, width) {
    if (this.n >= this.max) return;
    const i = this.n++;
    this.pos[i * 3] = x; this.pos[i * 3 + 1] = y; this.pos[i * 3 + 2] = z;
    this.data[i * 3] = hp; this.data[i * 3 + 1] = shield; this.data[i * 3 + 2] = width;
  }
  end() {
    this.geo.instanceCount = this.n;
    this.geo.attributes.iPos.needsUpdate = true;
    this.geo.attributes.iData.needsUpdate = true;
  }
  dispose() {
    this.mesh.parent?.remove(this.mesh);
    this.geo.dispose();
  }
}

export class BlobShadows {
  constructor(scene, max = 600) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 4, 32, 32, 31);
    gr.addColorStop(0, 'rgba(0,0,0,0.55)');
    gr.addColorStop(0.6, 'rgba(0,0,0,0.35)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);
    this.mesh = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, color: 0x1a2a3a }), max);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.count = 0;
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    scene.add(this.mesh);
    this.m = new THREE.Matrix4();
    this.n = 0;
    this.max = max;
  }
  begin() {
    this.n = 0;
  }
  push(x, z, s) {
    if (this.n >= this.max) return;
    this.m.makeScale(s, 1, s);
    this.m.setPosition(x, 0.06, z);
    this.mesh.setMatrixAt(this.n++, this.m);
  }
  end() {
    this.mesh.count = this.n;
    this.mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() {
    this.mesh.parent?.remove(this.mesh);
  }
}
