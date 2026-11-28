// GPU renderer + stylised post pipeline:
//  scene (HDR, low-res, nearest) -> depth outlines -> bloom -> tonemap/grade -> pixel-upscale to screen.
import * as THREE from 'three';

const FS_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const OUTLINE_FRAG = /* glsl */ `
#include <packing>
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform vec2 texel;
uniform float cameraNear;
uniform float cameraFar;
uniform float strength;
varying vec2 vUv;
float lin(vec2 uv){
  float d = texture2D(tDepth, uv).x;
  return -perspectiveDepthToViewZ(d, cameraNear, cameraFar);
}
void main(){
  vec4 c = texture2D(tColor, vUv);
  float dc = lin(vUv);
  vec2 offs[4];
  offs[0] = vec2(texel.x, 0.0); offs[1] = vec2(-texel.x, 0.0);
  offs[2] = vec2(0.0, texel.y); offs[3] = vec2(0.0, -texel.y);
  float best = 0.0;
  vec3 nearCol = c.rgb;
  float th = 0.028 * dc + 0.04;
  for (int i = 0; i < 4; i++) {
    vec2 uv = vUv + offs[i];
    float dn = lin(uv);
    float dop = lin(vUv - offs[i]);
    float diff = dc - dn;
    float lap = abs(diff - (dop - dc));
    vec4 cn = texture2D(tColor, uv);
    if (diff > th && lap > th && cn.a > 0.5 && diff > best) { best = diff; nearCol = cn.rgb; }
  }
  vec3 col = c.rgb;
  if (best > 0.0) {
    vec3 ink = nearCol * vec3(0.20, 0.20, 0.26) + vec3(0.005, 0.006, 0.02);
    col = mix(col, ink, strength);
  }
  gl_FragColor = vec4(col, 1.0);
}`;

const BRIGHT_FRAG = /* glsl */ `
uniform sampler2D tColor;
uniform float threshold;
varying vec2 vUv;
void main(){
  vec3 c = texture2D(tColor, vUv).rgb;
  float l = max(c.r, max(c.g, c.b));
  float k = smoothstep(threshold, threshold + 0.6, l);
  gl_FragColor = vec4(c * k, 1.0);
}`;

const BLUR_FRAG = /* glsl */ `
uniform sampler2D tColor;
uniform vec2 dir;
varying vec2 vUv;
void main(){
  vec3 s = texture2D(tColor, vUv).rgb * 0.227027;
  s += texture2D(tColor, vUv + dir * 1.384615).rgb * 0.316216;
  s += texture2D(tColor, vUv - dir * 1.384615).rgb * 0.316216;
  s += texture2D(tColor, vUv + dir * 3.230769).rgb * 0.070270;
  s += texture2D(tColor, vUv - dir * 3.230769).rgb * 0.070270;
  gl_FragColor = vec4(s, 1.0);
}`;

const FINAL_FRAG = /* glsl */ `
uniform sampler2D tColor;
uniform sampler2D tBloomA;
uniform sampler2D tBloomB;
uniform vec2 lowSize;
uniform float pixel;
uniform float bloom;
uniform float exposure;
uniform float saturation;
uniform float contrast;
uniform float lift;
uniform vec3 grade;
uniform vec4 tint;
uniform float vignette;
uniform float time;
varying vec2 vUv;
vec3 aces(vec3 x){ return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14), 0.0, 1.0); }
void main(){
  vec2 uv = gl_FragCoord.xy / (lowSize * pixel);
  vec3 c = texture2D(tColor, uv).rgb;
  vec3 b = texture2D(tBloomA, uv).rgb * 0.75 + texture2D(tBloomB, uv).rgb * 0.9;
  c += b * bloom;
  c *= exposure;
  c = aces(c);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, saturation);
  c = (c - 0.5) * contrast + 0.5;
  c = lift + c * (1.0 - lift);
  c *= grade;
  vec2 q = vUv - 0.5;
  float v = smoothstep(0.85, 0.25, length(q * vec2(1.15, 1.0)));
  c *= mix(1.0 - vignette, 1.0, v);
  c = mix(c, tint.rgb, tint.a * (1.0 - v * 0.65));
  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  #include <colorspace_fragment>
}`;

export class Engine {
  constructor(canvas) {
    this.canvas = canvas;
    const r = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'high-performance',
      alpha: false,
      stencil: false,
      depth: true,
    });
    r.setPixelRatio(1);
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    r.autoClear = true;
    this.renderer = r;
    this.pixel = 2;
    this.bloomOn = true;
    this.quality = { shadows: 2 };

    this.fsScene = new THREE.Scene();
    this.fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const tri = new THREE.BufferGeometry();
    tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    tri.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2));
    this.fsQuad = new THREE.Mesh(tri, null);
    this.fsQuad.frustumCulled = false;
    this.fsScene.add(this.fsQuad);

    const mk = (frag, uniforms) =>
      new THREE.ShaderMaterial({ vertexShader: FS_VERT, fragmentShader: frag, uniforms, depthTest: false, depthWrite: false });
    this.matOutline = mk(OUTLINE_FRAG, {
      tColor: { value: null },
      tDepth: { value: null },
      texel: { value: new THREE.Vector2() },
      cameraNear: { value: 0.1 },
      cameraFar: { value: 1000 },
      strength: { value: 0.92 },
    });
    this.matBright = mk(BRIGHT_FRAG, { tColor: { value: null }, threshold: { value: 1.15 } });
    this.matBlur = mk(BLUR_FRAG, { tColor: { value: null }, dir: { value: new THREE.Vector2() } });
    this.matFinal = mk(FINAL_FRAG, {
      tColor: { value: null },
      tBloomA: { value: null },
      tBloomB: { value: null },
      lowSize: { value: new THREE.Vector2(1, 1) },
      pixel: { value: 2 },
      bloom: { value: 0.85 },
      exposure: { value: 1.0 },
      saturation: { value: 1.18 },
      contrast: { value: 1.04 },
      lift: { value: 0 },
      grade: { value: new THREE.Vector3(1, 1, 1) },
      tint: { value: new THREE.Vector4(0, 0, 0, 0) },
      vignette: { value: 0.22 },
      time: { value: 0 },
    });
    this.tint = this.matFinal.uniforms.tint.value;
    this.tintFade = 0;

    this.width = 0;
    this.height = 0;
    this.lowW = 1;
    this.lowH = 1;
    this._makeTargets(2, 2);
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  _rt(w, h, nearest, depth) {
    const o = {
      type: THREE.HalfFloatType,
      minFilter: nearest ? THREE.NearestFilter : THREE.LinearFilter,
      magFilter: nearest ? THREE.NearestFilter : THREE.LinearFilter,
      depthBuffer: !!depth,
      stencilBuffer: false,
      generateMipmaps: false,
    };
    if (depth) {
      o.depthTexture = new THREE.DepthTexture(w, h);
      o.depthTexture.type = THREE.UnsignedIntType;
    }
    const rt = new THREE.WebGLRenderTarget(w, h, o);
    rt.texture.colorSpace = THREE.LinearSRGBColorSpace;
    return rt;
  }

  _makeTargets(w, h) {
    for (const k of ['rtScene', 'rtComp', 'rtB1', 'rtB2', 'rtB3', 'rtB4']) {
      if (this[k]) {
        if (this[k].depthTexture) this[k].depthTexture.dispose();
        this[k].dispose();
      }
    }
    this.rtScene = this._rt(w, h, true, true);
    this.rtComp = this._rt(w, h, true, false);
    const hw = Math.max(1, w >> 1), hh = Math.max(1, h >> 1);
    const qw = Math.max(1, w >> 2), qh = Math.max(1, h >> 2);
    this.rtB1 = this._rt(hw, hh, false, false);
    this.rtB2 = this._rt(hw, hh, false, false);
    this.rtB3 = this._rt(qw, qh, false, false);
    this.rtB4 = this._rt(qw, qh, false, false);
  }

  // Colour styles: 0 = Vibrant (default), 1 = Calm, 2 = Muted.
  setColorStyle(i) {
    const P = [
      { sat: 1.18, con: 1.04, bloom: 0.85, exp: 1.0, vig: 0.22, lift: 0, grade: [1, 1, 1], ink: 0.92 },
      { sat: 0.98, con: 0.93, bloom: 0.6, exp: 0.98, vig: 0.14, lift: 0.025, grade: [1, 0.995, 0.985], ink: 0.8 },
      { sat: 0.64, con: 0.95, bloom: 0.45, exp: 0.95, vig: 0.18, lift: 0.03, grade: [1.0, 0.975, 0.93], ink: 0.78 },
    ];
    const p = P[Math.max(0, Math.min(P.length - 1, i | 0))];
    const u = this.matFinal.uniforms;
    u.saturation.value = p.sat;
    u.contrast.value = p.con;
    u.bloom.value = p.bloom;
    u.exposure.value = p.exp;
    u.vignette.value = p.vig;
    u.lift.value = p.lift;
    u.grade.value.set(...p.grade);
    this.matOutline.uniforms.strength.value = p.ink;
    this.colorStyle = i | 0;
  }

  setPixel(p) {
    this.pixel = Math.max(1, Math.min(6, p | 0));
    this.resize(true);
  }

  resize(force) {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    if (!force && w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, true);
    this.lowW = Math.ceil(w / this.pixel);
    this.lowH = Math.ceil(h / this.pixel);
    this._makeTargets(this.lowW, this.lowH);
    this.matOutline.uniforms.texel.value.set(1 / this.lowW, 1 / this.lowH);
    this.matFinal.uniforms.lowSize.value.set(this.lowW, this.lowH);
    this.matFinal.uniforms.pixel.value = this.pixel;
    if (this.onResize) this.onResize(this.lowW, this.lowH);
  }

  get aspect() {
    return this.lowW / this.lowH;
  }

  // Pixel height of the low-res buffer, used for particle size attenuation.
  get lowHeight() {
    return this.lowH;
  }

  // Converts client pixel coordinates to normalised device coordinates for raycasting.
  screenToNDC(x, y, out) {
    const u = x / (this.lowW * this.pixel);
    const v = (this.height - y) / (this.lowH * this.pixel);
    out.set(u * 2 - 1, v * 2 - 1);
    return out;
  }

  // Projects a world point to client pixels.
  worldToScreen(p, camera, out) {
    const v = this._tmpV || (this._tmpV = new THREE.Vector3());
    v.copy(p).project(camera);
    out.x = ((v.x + 1) / 2) * this.lowW * this.pixel;
    out.y = this.height - ((v.y + 1) / 2) * this.lowH * this.pixel;
    out.z = v.z;
    return out;
  }

  flash(r, g, b, a) {
    this.tint.set(r, g, b, Math.max(this.tint.w, a));
  }

  _pass(mat, target) {
    this.fsQuad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.fsScene, this.fsCam);
  }

  render(scene, camera, dt = 0.016) {
    const r = this.renderer;
    this.tint.w = Math.max(0, this.tint.w - dt * 1.6);
    this.matFinal.uniforms.time.value += dt;
    camera.aspect = this.aspect;
    camera.updateProjectionMatrix();
    r.setRenderTarget(this.rtScene);
    r.render(scene, camera);

    const o = this.matOutline.uniforms;
    o.tColor.value = this.rtScene.texture;
    o.tDepth.value = this.rtScene.depthTexture;
    o.cameraNear.value = camera.near;
    o.cameraFar.value = camera.far;
    this._pass(this.matOutline, this.rtComp);

    const f = this.matFinal.uniforms;
    if (this.bloomOn) {
      this.matBright.uniforms.tColor.value = this.rtComp.texture;
      this._pass(this.matBright, this.rtB1);
      const bu = this.matBlur.uniforms;
      bu.tColor.value = this.rtB1.texture;
      bu.dir.value.set(1 / this.rtB1.width, 0);
      this._pass(this.matBlur, this.rtB2);
      bu.tColor.value = this.rtB2.texture;
      bu.dir.value.set(0, 1 / this.rtB1.height);
      this._pass(this.matBlur, this.rtB1);
      bu.tColor.value = this.rtB1.texture;
      bu.dir.value.set(1 / this.rtB3.width, 0);
      this._pass(this.matBlur, this.rtB3);
      bu.tColor.value = this.rtB3.texture;
      bu.dir.value.set(0, 1 / this.rtB3.height);
      this._pass(this.matBlur, this.rtB4);
      bu.tColor.value = this.rtB4.texture;
      bu.dir.value.set(2 / this.rtB3.width, 0);
      this._pass(this.matBlur, this.rtB3);
      bu.tColor.value = this.rtB3.texture;
      bu.dir.value.set(0, 2 / this.rtB3.height);
      this._pass(this.matBlur, this.rtB4);
      f.bloom.value = this.bloomStrength ?? 0.85;
    } else {
      f.bloom.value = 0;
    }
    f.tColor.value = this.rtComp.texture;
    f.tBloomA.value = this.rtB1.texture;
    f.tBloomB.value = this.rtB4.texture;
    this._pass(this.matFinal, null);
  }

  setShadowQuality(q, sun) {
    this.quality.shadows = q;
    this.renderer.shadowMap.enabled = q > 0;
    if (sun) {
      const size = q >= 3 ? 4096 : q === 2 ? 2048 : 1024;
      sun.castShadow = q > 0;
      if (sun.shadow.mapSize.x !== size) {
        sun.shadow.mapSize.set(size, size);
        if (sun.shadow.map) {
          sun.shadow.map.dispose();
          sun.shadow.map = null;
        }
      }
    }
    // force material recompiles so shadow defines update
    this.renderer.shadowMap.needsUpdate = true;
  }
}
