// Procedural audio: every sound effect is synthesised with WebAudio (no asset files),
// plus a gentle generative soundtrack that shifts mood for boss waves.

export class Audio {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.last = {};
    this.listener = { x: 0, z: 0, zoom: 70 };
    this.mood = 'menu';
    this.step = 0;
    this.enabled = typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
    if (this.enabled) {
      const unlock = () => {
        this.init();
        window.removeEventListener('pointerdown', unlock);
        window.removeEventListener('keydown', unlock);
      };
      window.addEventListener('pointerdown', unlock);
      window.addEventListener('keydown', unlock);
    }
  }

  init() {
    if (this.ctx) return;
    const C = window.AudioContext || window.webkitAudioContext;
    const ctx = new C();
    this.ctx = ctx;
    this.master = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.musicBus = ctx.createGain();
    this.sfxBus.connect(this.master);
    this.musicBus.connect(this.master);
    // shared noise buffer
    const len = ctx.sampleRate * 1.5;
    this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // reverb-ish delay for music
    this.delay = ctx.createDelay(1);
    this.delay.delayTime.value = 0.32;
    const fb = ctx.createGain();
    fb.gain.value = 0.32;
    const dl = ctx.createBiquadFilter();
    dl.type = 'lowpass';
    dl.frequency.value = 2200;
    this.delay.connect(dl).connect(fb).connect(this.delay);
    this.delay.connect(this.musicBus);
    this.applyVolumes();
    this._musicTimer = setInterval(() => this._tick(), 150);
    if (this.wantTrack) this.setTrack(this.wantTrack);
  }

  // 1.5: stream a looping soundtrack file (lava / clockwork maps) through the music bus.
  // null fades back to the generated score.
  setTrack(url) {
    this.wantTrack = url || null;
    if (!this.ctx || this.trackUrl === this.wantTrack) return;
    this.trackUrl = this.wantTrack;
    const now = this.ctx.currentTime;
    if (this.track) {
      const old = this.track;
      old.g.gain.cancelScheduledValues(now);
      old.g.gain.setValueAtTime(old.g.gain.value, now);
      old.g.gain.linearRampToValueAtTime(0, now + 1.2);
      setTimeout(() => { old.el.pause(); old.el.src = ''; }, 1300);
      this.track = null;
    }
    if (!url) return;
    // a real <audio> element (this file's own class is also called Audio, so `new Audio()` would be the wrong one)
    const el = document.createElement('audio');
    el.src = url;
    el.loop = true;
    const g = this.ctx.createGain();
    g.gain.value = 0;
    this.ctx.createMediaElementSource(el).connect(g).connect(this.musicBus);
    g.gain.linearRampToValueAtTime(1.1, now + 2.5);
    el.play().catch(() => {});
    this.track = { el, g };
  }

  applyVolumes() {
    if (!this.ctx) return;
    const s = this.settings;
    this.master.gain.value = s.master;
    this.sfxBus.gain.value = s.sfx * 0.9;
    this.musicBus.gain.value = s.music * 0.5;
  }

  setListener(x, z, zoom) {
    this.listener.x = x;
    this.listener.z = z;
    this.listener.zoom = zoom;
  }

  _env(g, t, a, d, peak) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  }

  _osc(type, f0, f1, dur, vol, out, t = this.ctx.currentTime, attack = 0.005) {
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    this._env(g, t, attack, dur, vol);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + dur + attack + 0.05);
  }

  _noise(filter, freq, dur, vol, out, t = this.ctx.currentTime, q = 1, f1) {
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, t);
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    f.Q.value = q;
    const g = this.ctx.createGain();
    this._env(g, t, 0.004, dur, vol);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + dur + 0.05);
  }

  play(name, pos) {
    if (!this.ctx || this.ctx.state !== 'running') {
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const now = this.ctx.currentTime;
    const minGap = { shoot: 0.045, pop: 0.03, laser: 0.05, shard: 0.05, flak: 0.05, boom: 0.06, slash: 0.06, ui: 0.02, hover: 0.04 }[name] ?? 0.04;
    if (this.last[name] && now - this.last[name] < minGap) return;
    this.last[name] = now;
    let vol = 1, pan = 0;
    if (pos) {
      const dx = pos.x - this.listener.x, dz = pos.z - this.listener.z;
      const d = Math.hypot(dx, dz);
      vol = Math.max(0.15, 1 - d / (this.listener.zoom * 1.3));
      pan = Math.max(-0.8, Math.min(0.8, dx / 50));
    }
    const out = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : this.ctx.createGain();
    if (out.pan) out.pan.value = pan;
    const g = this.ctx.createGain();
    g.gain.value = vol;
    out.connect(g).connect(this.sfxBus);
    setTimeout(() => { try { out.disconnect(); g.disconnect(); } catch (e) {} }, 3000);
    const r = Math.random();
    switch (name) {
      case 'shoot': this._osc('square', 880 + r * 120, 420, 0.06, 0.07, out); break;
      case 'cannon': this._osc('sine', 150, 45, 0.25, 0.4, out); this._noise('lowpass', 700, 0.25, 0.25, out); break;
      case 'boom': this._osc('sine', 110, 35, 0.4, 0.4, out); this._noise('lowpass', 1200, 0.45, 0.35, out, undefined, 1, 200); break;
      case 'flak': this._noise('bandpass', 1600, 0.09, 0.25, out, undefined, 2); this._osc('square', 500, 300, 0.05, 0.05, out); break;
      case 'shard': this._osc('triangle', 1200 + r * 200, 1900, 0.08, 0.08, out); break;
      case 'rail': this._osc('sawtooth', 2400, 180, 0.35, 0.12, out); this._noise('highpass', 3000, 0.25, 0.12, out); this._osc('sine', 90, 40, 0.3, 0.3, out); break;
      case 'slash': this._noise('highpass', 2600, 0.1, 0.16, out, undefined, 1, 6000); break;
      case 'fire': this._noise('lowpass', 900 + r * 300, 0.22, 0.12, out, undefined, 1, 300); break;
      case 'gong': this._osc('sine', 196, 188, 1.4, 0.32, out); this._osc('sine', 412, 400, 1.0, 0.14, out); this._osc('triangle', 690, 660, 0.7, 0.06, out); this._noise('lowpass', 500, 0.15, 0.2, out); break;
      case 'mortar': this._osc('sine', 220, 70, 0.3, 0.35, out); this._noise('lowpass', 500, 0.2, 0.2, out); break;
      case 'zap': {
        const t = now;
        for (let i = 0; i < 4; i++) this._osc('sawtooth', 300 + Math.random() * 900, 200 + Math.random() * 400, 0.04, 0.06, out, t + i * 0.025);
        this._noise('bandpass', 3000, 0.15, 0.12, out, t, 3);
        break;
      }
      case 'cast': this._osc('sine', 300, 1200, 0.45, 0.12, out); this._osc('triangle', 600, 2400, 0.45, 0.06, out); break;
      case 'frost': this._osc('triangle', 1800, 2400, 0.3, 0.05, out); this._noise('highpass', 5000, 0.35, 0.08, out); break;
      case 'slam': this._osc('sine', 70, 30, 0.35, 0.5, out); this._noise('lowpass', 400, 0.3, 0.3, out); break;
      case 'laser': this._osc('sine', 1600, 900, 0.06, 0.05, out); break;
      case 'hex': this._osc('square', 280, 620, 0.1, 0.05, out); this._osc('sine', 560, 1240, 0.1, 0.04, out); break;
      case 'gravity': this._osc('sine', 340, 50, 0.55, 0.25, out); this._noise('lowpass', 300, 0.5, 0.15, out); break;
      case 'throw': this._noise('bandpass', 900, 0.12, 0.12, out, undefined, 1.5, 300); break;
      case 'place': this._osc('triangle', 523, 523, 0.12, 0.2, out); this._osc('triangle', 784, 784, 0.18, 0.15, out, now + 0.06); this._osc('sine', 120, 60, 0.15, 0.25, out); break;
      case 'upgrade': [523, 659, 784, 1046].forEach((f, i) => this._osc('triangle', f, f, 0.18, 0.13, out, now + i * 0.06)); break;
      case 'sell': [784, 587, 392].forEach((f, i) => this._osc('triangle', f, f, 0.12, 0.12, out, now + i * 0.05)); break;
      case 'pop': this._osc('sine', 500 + r * 300, 1400, 0.07, 0.1, out); break;
      case 'bossdie':
        this._osc('sine', 80, 25, 1.2, 0.5, out); this._noise('lowpass', 1500, 1.2, 0.4, out, undefined, 1, 100);
        [392, 494, 587, 784].forEach((f, i) => this._osc('triangle', f, f, 0.8, 0.1, out, now + 0.2 + i * 0.08));
        break;
      case 'leak': this._osc('square', 140, 70, 0.3, 0.15, out); this._osc('sine', 70, 40, 0.3, 0.3, out); break;
      case 'wave': [220, 277, 330].forEach((f) => this._osc('sawtooth', f, f, 0.6, 0.05, out, now, 0.05)); break;
      case 'bosswave': [110, 131, 165].forEach((f) => this._osc('sawtooth', f, f * 0.98, 1.4, 0.09, out, now, 0.1)); this._osc('sine', 55, 40, 1.5, 0.3, out); break;
      case 'bossin': this._osc('sawtooth', 60, 45, 1.2, 0.15, out, now, 0.2); this._noise('lowpass', 200, 1.2, 0.3, out); break;
      case 'summon': this._osc('sine', 200, 800, 0.4, 0.1, out); this._osc('triangle', 300, 1200, 0.4, 0.06, out); break;
      case 'charge': this._osc('sawtooth', 80, 320, 1.1, 0.08, out, now, 0.4); break;
      case 'stomp': this._osc('sine', 60, 25, 0.6, 0.6, out); this._noise('lowpass', 600, 0.6, 0.4, out, undefined, 1, 80); break;
      case 'shield': this._osc('triangle', 600, 1200, 0.3, 0.1, out); this._osc('triangle', 900, 1800, 0.3, 0.06, out); break;
      case 'warcry': this._osc('sawtooth', 180, 260, 0.6, 0.1, out, now, 0.08); break;
      case 'curse': this._osc('sawtooth', 300, 90, 0.9, 0.08, out); this._osc('sine', 460, 140, 0.9, 0.08, out); break;
      case 'rally': [392, 523, 659, 784].forEach((f, i) => this._osc('sawtooth', f, f, 0.25, 0.06, out, now + i * 0.08)); break;
      case 'wall': this._noise('lowpass', 500, 0.3, 0.25, out); this._osc('triangle', 200, 300, 0.2, 0.1, out); break;
      case 'break': this._noise('bandpass', 700, 0.35, 0.3, out, undefined, 1, 200); break;
      case 'ui': this._osc('triangle', 880, 1320, 0.05, 0.08, out); break;
      case 'hover': this._osc('sine', 1400, 1500, 0.03, 0.025, out); break;
      case 'error': this._osc('square', 180, 150, 0.15, 0.08, out); break;
      case 'chat': this._osc('sine', 1046, 1318, 0.08, 0.06, out); break;
      case 'win': [523, 659, 784, 1046, 1318].forEach((f, i) => this._osc('triangle', f, f, 0.4, 0.14, out, now + i * 0.12)); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => this._osc('triangle', f, f * 0.98, 0.5, 0.14, out, now + i * 0.22)); break;
      case 'coin': this._osc('square', 1318, 1760, 0.06, 0.04, out); break;
      case 'ping': this._osc('sine', 1568, 1568, 0.12, 0.12, out); this._osc('sine', 2093, 2093, 0.15, 0.08, out, now + 0.08); break;
      default: this._osc('sine', 600, 800, 0.05, 0.05, out);
    }
  }

  setMood(m) {
    this.mood = m;
  }

  // simple generative soundtrack
  _tick() {
    if (!this.ctx || this.ctx.state !== 'running' || this.settings.music <= 0.001 || this.track) return;
    const t = this.ctx.currentTime + 0.05;
    const s = this.step++;
    const boss = this.mood === 'boss';
    const scale = boss ? [0, 3, 5, 7, 10] : [0, 2, 4, 7, 9];
    const roots = boss ? [45, 41, 43, 40] : [48, 43, 45, 41];
    const root = roots[Math.floor(s / 32) % 4];
    const f = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const out = this.musicBus;
    if (s % 32 === 0) {
      for (const n of [0, 7, boss ? 3 : 4, 12]) {
        const o = this.ctx.createOscillator(), g = this.ctx.createGain(), lp = this.ctx.createBiquadFilter();
        o.type = 'triangle';
        o.frequency.value = f(root + n);
        lp.type = 'lowpass';
        lp.frequency.value = 900;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.035, t + 1.2);
        g.gain.linearRampToValueAtTime(0.0001, t + 4.8);
        o.connect(lp).connect(g).connect(out);
        o.start(t);
        o.stop(t + 5);
      }
    }
    if (s % 2 === 0 && Math.random() < (this.mood === 'menu' ? 0.55 : 0.7)) {
      const n = root + 12 + scale[Math.floor(Math.random() * scale.length)] + (Math.random() < 0.3 ? 12 : 0);
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.value = f(n);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.05, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      o.connect(g);
      g.connect(out);
      g.connect(this.delay);
      o.start(t);
      o.stop(t + 0.7);
    }
    if (this.mood !== 'menu' && s % 8 === 0) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(boss ? 70 : 90, t);
      o.frequency.exponentialRampToValueAtTime(40, t + 0.2);
      g.gain.setValueAtTime(boss ? 0.12 : 0.07, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 0.3);
    }
  }
}
