// The App: owns the renderer, cameras, audio, LAN session, menus, the attract-mode backdrop,
// the 3D showcase and every live match (solo or LAN co-op).
import * as THREE from 'three';
import { Engine } from './engine/renderer.js';
import { CameraRig } from './engine/camera.js';
import { Audio } from './engine/audio.js';
import { TIME, ghostMaterial, glow, toon } from './engine/materials.js';
import { G, Builder, animate, disposeOwned } from './engine/model.js';
import { Match } from './game/match.js';
import { TOWER_MAP, TOWERS, CATS } from './data/towers.js';
import { ENEMIES } from './data/enemies.js';
import { MODES } from './data/modes.js';
import { MAPS, BOUNDS, getMap } from './data/maps.js';
import { themeOf } from './data/themes.js';
import { skinsScreen } from './ui/skins_screen.js';
import { profile, save, applyMatchResult, markSeen, equippedSkin } from './data/save.js';
import { VERSION_ID } from './data/changelog.js';
import { createTransport, Session, PLAYER_COLORS, QUICKCHAT } from './net/net.js';
import { buildTowerModel } from './models/towers.js';
import { buildEnemyModel } from './models/enemies.js';
import { h, clear, toast, hex, modal, fmt, hideTooltip } from './ui/dom.js';
import { HUD } from './ui/hud.js';
import { HoverInfo } from './ui/hover.js';
import { towerIcon, pregenerate } from './ui/icons.js';
import * as S from './ui/screens.js';

const SNAP_INTERVAL = 0.08;

export class App {
  constructor() {
    this.canvas = document.getElementById('gl');
    this.ui = document.getElementById('ui');
    this.native = !!(window.shapeNative && window.shapeNative.isElectron);
    this.settings = profile.settings;
    this.engine = new Engine(this.canvas);
    this.camera = new THREE.PerspectiveCamera(40, this.engine.aspect, 0.5, 2600);
    this.rig = new CameraRig(this.camera, this.canvas);
    this.rig.sens = this.settings.camSens;
    this.rig.edgePan = this.settings.edgePan;
    this.audio = new Audio(this.settings);
    this.transport = createTransport();
    this.session = new Session(this.transport);
    this.match = null;
    this.hud = null;
    this.view = 'menu';
    this.raycaster = new THREE.Raycaster();
    this.ndc = new THREE.Vector2();
    this.mouse = { x: 0, y: 0, ground: new THREE.Vector3(), onCanvas: false };
    this.plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.paused = false;
    this.placing = null;
    this.selected = null;
    this.remote = new Map();
    this.pings = [];
    this.fpsAvg = 60;
    this.coop = false;
    this.isHost = true;
    this.localId = 0;
    this.playLobby = false;
    this._snapT = 0;
    this._curT = 0;
    this._last = performance.now();
    this.localStats = { placedCat: {}, upgrades: 0 };
    this._bindSession();
    this._bindInput();
    this.applyGraphics();
  }

  // ================================================================== boot
  async boot() {
    const bar = document.querySelector('#boot .boot-bar i');
    const tip = document.querySelector('#boot .boot-tip');
    const step = async (p, text) => {
      if (bar) bar.style.width = Math.round(p * 100) + '%';
      if (tip) tip.textContent = text;
      await new Promise((r) => setTimeout(r, 16));
    };
    await step(0.05, 'Warming up the GPU…');
    const ids = TOWERS.map((t) => t.id);
    for (let i = 0; i < ids.length; i++) {
      towerIcon(ids[i], 0);
      if (i % 3 === 0) await step(0.1 + (i / ids.length) * 0.5, 'Sculpting towers…');
    }
    await step(0.65, 'Growing grass…');
    this.startAttract();
    await step(0.9, 'Painting the sky…');
    this.engine.render(this.scene, this.camera, 0.016);
    await step(1, 'Ready!');
    const boot = document.getElementById('boot');
    boot.classList.add('done');
    setTimeout(() => boot.remove(), 700);
    requestAnimationFrame((t) => this.loop(t));
    this._bindHidden();
    this.showMenu();
    if (!profile.username) this.askUsername(true);
    else if (profile.seenChangelog !== VERSION_ID) this.showChangelog();
    if (this.native) setTimeout(() => this.checkForUpdates(false), 3500);
  }

  // Looks for a newer GitHub release; offers it in a modal (quietly does nothing if offline).
  async checkForUpdates(manual) {
    if (!this.native || !window.shapeNative.update) return;
    let info;
    try {
      info = await window.shapeNative.update.check();
    } catch (e) {
      info = { ok: false, reason: String(e) };
    }
    if (!info || !info.ok) {
      if (manual) toast((info && info.reason) || 'Could not check for updates', 'warn', 3000);
      return;
    }
    if (!info.available) {
      if (manual) toast(`You're on the latest version (v${info.current})`, 'good', 2600);
      return;
    }
    if (!manual && (this.match?.live || document.querySelector('.modal-wrap'))) {
      // don't interrupt a game or an open dialog; ask again when back on the menu
      this._pendingUpdate = info;
      return;
    }
    S.updateModal(this, info);
  }

  async gpuInfo() {
    let text = '';
    try {
      const gl = this.engine.renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      text = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
    } catch (e) {}
    if (this.native) {
      try {
        const g = await window.shapeNative.app.gpuInfo();
        const st = g.status || {};
        text += ` · WebGL: ${st.webgl2 || st.webgl || '?'} · GPU raster: ${st.gpu_compositing || '?'}`;
      } catch (e) {}
    }
    return text || 'Unknown';
  }

  applyGraphics() {
    const s = this.settings;
    if (![2, 3, 5].includes(s.pixel)) s.pixel = s.pixel > 3 ? 5 : s.pixel === 3 ? 3 : 2;
    if (this.engine.pixel !== s.pixel) this.engine.setPixel(s.pixel);
    if (this.engine.colorStyle !== s.colorStyle) this.engine.setColorStyle(s.colorStyle || 0);
    this.engine.bloomOn = !!s.bloom;
    if (this.match) {
      this.engine.setShadowQuality(s.shadows, this.match.world.sun);
      this.match.fx.showNumbers = !!s.numbers && !this.match.attract;
      this.match.fx.quality = s.quality;
    } else this.engine.renderer.shadowMap.enabled = s.shadows > 0;
  }

  setFullscreen(v) {
    if (this.native) window.shapeNative.app.fullscreen(v);
    else if (v) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  quit() {
    if (this.native) window.shapeNative.app.quit();
  }

  // ================================================================== screens
  setScreen(el, view = 'menu') {
    hideTooltip();
    if (this.screenEl) this.screenEl.remove();
    this.screenEl = el;
    if (el) this.ui.appendChild(el);
    this.view = view;
    if (view !== 'showcase') this.camera.clearViewOffset();
  }

  showMenu() {
    if (this._pendingUpdate && !document.querySelector('.modal-wrap')) {
      const u = this._pendingUpdate;
      this._pendingUpdate = null;
      setTimeout(() => S.updateModal(this, u), 800);
    }
    this.playLobby = false;
    if (!this.match || !this.match.attract) this.startAttract();
    this.audio.setMood('menu');
    this.setScreen(S.mainMenu(this), 'menu');
  }
  showPlay(lobby, keep) {
    this.playLobby = !!lobby;
    this.setScreen(S.playScreen(this), 'menu');
  }
  showMulti() {
    this.setScreen(S.multiScreen(this), 'menu');
  }
  showLobby() {
    this.setScreen(S.lobbyScreen(this), 'menu');
  }
  showLobbyEdit() {
    this.playSel = { mode: this.session.mode, map: this.session.map, mods: [...(this.session.mods || [])] };
    this.setScreen(S.playScreen(this, { lobbyEdit: true, onDone: () => this.showLobby() }), 'menu');
  }
  showLoadout(back) {
    this.setScreen(S.loadoutScreen(this, back), 'showcase');
  }
  showShop(focus) {
    this.setScreen(S.shopScreen(this, focus), 'showcase');
  }
  showSkins(focus) {
    this.setScreen(skinsScreen(this, focus), 'showcase');
  }
  showCodex() {
    this.setScreen(S.codexScreen(this), 'showcase');
  }
  showSettings() {
    S.settingsModal(this);
  }
  showControls() {
    S.controlsModal();
  }
  showChangelog() {
    import('./data/save.js').then((m) => m.markChangelogSeen());
    S.changelogModal();
  }
  askUsername(first) {
    S.usernameModal(this, first, () => {
      if (this.view === 'menu' && !this.match?.live) this.showMenu();
      if (first && profile.seenChangelog !== VERSION_ID) setTimeout(() => this.showChangelog(), 300);
    });
  }

  // ================================================================== attract mode
  startAttract() {
    this.disposeMatch();
    const pool = ['meadow', 'windmill', 'cloverloop', 'petal', 'lakeside', 'foxglove', 'grove'];
    const mapId = pool[Math.floor(Math.random() * pool.length)];
    const modes = ['easy', 'normal', 'hard', 'cata'];
    const modeId = modes[Math.floor(Math.random() * modes.length)];
    const scene = new THREE.Scene();
    this.scene = scene;
    const m = new Match({ scene, engine: this.engine, camera: this.camera, mapId, modeId, players: [{ id: 99, name: 'Demo', color: 0xffffff, loadout: [] }], localId: 99, isHost: true, seed: (Math.random() * 1e9) | 0, grass: this.settings.grass, shadows: this.settings.shadows > 0 });
    m.attract = true;
    m.cash[99] = 1e9;
    m.fx.showNumbers = false;
    const picks = ['pellet', 'cannon', 'prism', 'halo', 'volt', 'frost', 'rail', 'blade', 'mortar', 'sage', 'golem', 'flak', 'eye', 'mill', 'drum', 'commander', 'beacon', 'hex', 'gravity'];
    let placed = 0;
    for (let tries = 0; tries < 1500 && placed < 16; tries++) {
      const id = picks[placed % picks.length];
      const def = TOWER_MAP[id];
      const p = m.paths[Math.floor(Math.random() * m.paths.length)];
      const q = p.pts[Math.floor(Math.random() * p.pts.length)];
      const ang = Math.random() * Math.PI * 2;
      const r = 3 + Math.random() * 4;
      const x = q.x + Math.cos(ang) * r, z = q.z + Math.sin(ang) * r;
      if (!m.canPlace(id, x, z, 99).ok) continue;
      m.action(99, { a: 'place', type: id, x, z });
      const t = m.towers[m.towers.length - 1];
      const lv = Math.floor(def.ups.length * (0.4 + Math.random() * 0.6));
      for (let i = 0; i < lv; i++) m.action(99, { a: 'upgrade', id: t.id });
      t.dropT = 1;
      placed++;
    }
    m.autoSkip = true;
    m.action(99, { a: 'start' });
    m.startWave(Math.max(1, Math.floor(Math.random() * 8) + 1));
    this.match = m;
    this.rig.orbit = { cx: 0, cz: 0, r: 64, h: 34, a: Math.random() * 6, speed: 0.035, ly: -2, fov: 45 };
    this.applyGraphics();
  }

  // ================================================================== dev gallery (visual review of models)
  // From the console: __app.devGallery(['pellet','cannon'], 'max', { cols: 2 }); __app.galleryExit();
  devGallery(ids, level = 0, o = {}) {
    if (!this.gal) {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x9fd8ff);
      const sun = new THREE.DirectionalLight(0xfff2d8, 2.7);
      sun.position.set(-10, 18, 12);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      const c = sun.shadow.camera;
      c.left = -40; c.right = 40; c.top = 40; c.bottom = -40; c.far = 120;
      sun.shadow.bias = -0.0005;
      scene.add(sun, sun.target, new THREE.HemisphereLight(0xcfe8ff, 0x6a9a4a, 1.3));
      const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), toon(0x79c43c));
      ground.rotation.x = -Math.PI / 2;
      ground.receiveShadow = true;
      scene.add(ground);
      const holder = new THREE.Group();
      scene.add(holder);
      this.gal = { scene, holder, models: [], t: 0, aim: 0, fire: 0, sun };
    }
    const g = this.gal;
    g.holder.children.forEach(disposeOwned);
    g.holder.clear();
    g.models = [];
    const cols = o.cols || Math.ceil(Math.sqrt(ids.length)), gap = o.gap || 5;
    ids.forEach((id, i) => {
      const def = TOWER_MAP[id];
      let m;
      if (def) {
        const lv = Array.isArray(level) ? level[i] : level;
        const L = lv === 'max' ? def.ups.length : Math.min(lv, def.ups.length);
        m = buildTowerModel(id, L, { shadow: true, skin: o.skins ? o.skins[i] : undefined });
      } else {
        const ed = ENEMIES[id];
        m = buildEnemyModel(id, ed);
        m.traverse((o) => o.isMesh && (o.castShadow = true));
        m.scale.setScalar((ed.size || 1) * (o.enemyScale ?? 1));
        if (ed.flying) m.position.y = 2.2;
        m.userData.enemy = true;
      }
      m.position.x = ((i % cols) - (cols - 1) / 2) * gap;
      m.position.z = Math.floor(i / cols) * gap;
      if (o.yaw !== undefined && m.userData.refs.yaw) m.userData.refs.yaw.rotation.y = o.yaw;
      g.holder.add(m);
      g.models.push(m);
    });
    const rows = Math.ceil(ids.length / cols);
    this.view = 'gallery';
    this.rig.orbit = null;
    const cam = this.camera;
    cam.clearViewOffset();
    cam.fov = o.fov || 30;
    const cz = ((rows - 1) * gap) / 2;
    const d = o.dist || Math.max(cols, rows * 1.2) * gap * 1.45 + 6;
    const ang = o.ang ?? 0;
    cam.position.set(Math.sin(ang) * d, d * (o.el ?? 0.42) + 1, cz + Math.cos(ang) * d);
    cam.lookAt(0, o.ly ?? 1.6, cz);
    cam.updateProjectionMatrix();
    this.ui.style.visibility = o.ui ? '' : 'hidden';
  }

  galleryCast(kind, dur = 1.2) {
    if (!this.gal) return;
    this.gal.kind = kind;
    this.gal.castT = dur;
    this.gal.castDur = dur;
  }

  galleryExit() {
    this.ui.style.visibility = '';
    this.view = 'menu';
    this.showMenu();
  }

  // ================================================================== showcase (loadout / shop / bestiary)
  _ensureShowcase() {
    if (this.sc) return this.sc;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa8dcff);
    scene.fog = new THREE.Fog(0xa8dcff, 40, 120);
    const sun = new THREE.DirectionalLight(0xfff2d8, 2.7);
    sun.position.set(6, 12, 8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    const sc = sun.shadow.camera;
    sc.left = -8; sc.right = 8; sc.top = 8; sc.bottom = -8;
    sun.shadow.bias = -0.0005;
    scene.add(sun, new THREE.HemisphereLight(0xcfe8ff, 0x6a9a4a, 1.3));
    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), toon(0x79c43c));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const b = new Builder(scene);
    const ped = b.p('hex', 0xcfc6b4, [0, 0.25, 0], [5.4, 0.5, 5.4], null, { flat: true });
    ped.receiveShadow = true;
    b.p('hex', 0xe9e1cf, [0, 0.55, 0], [4.6, 0.12, 4.6], null, { flat: true }).receiveShadow = true;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const c = b.p('oct', 0x8ff4ff, [Math.cos(a) * 3.2, 0.9, Math.sin(a) * 3.2], 0.35, null, { glow: 2 });
      b.a(c, 'bob', { amp: 0.15, sp: 1.5, ph: i });
    }
    const flowers = [0xffffff, 0xffe066, 0xff8fb8, 0xb58cff];
    for (let i = 0; i < 160; i++) {
      const a = Math.random() * Math.PI * 2, r = 4 + Math.random() * 18;
      b.p('oct', flowers[i % 4], [Math.cos(a) * r, 0.15, Math.sin(a) * r], 0.22, null, { noMask: true, shadow: false });
    }
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.3, r = 22 + Math.random() * 12;
      b.p('ico1', i % 2 ? 0x4f9e35 : 0x62b83f, [Math.cos(a) * r, 2.5, Math.sin(a) * r], [4, 3.5, 4]);
      b.p('cyl8', 0x8a5a34, [Math.cos(a) * r, 0.8, Math.sin(a) * r], [0.5, 1.6, 0.5]);
    }
    const subject = new THREE.Group();
    subject.position.y = 0.62;
    scene.add(subject);
    this.sc = { scene, subject, root: scene, angle: 0.6, dist: 12, height: 3, kind: null, id: null };
    return this.sc;
  }

  // Fits any model into the pedestal stage at a consistent on-screen size.
  _fitShowcase(m, target) {
    const sc = this.sc;
    sc.subject.scale.setScalar(1);
    const box = new THREE.Box3().setFromObject(m);
    const size = box.getSize(new THREE.Vector3());
    const k = target / Math.max(size.y, size.x * 0.85, size.z * 0.85, 0.01);
    sc.fit = k;
    m.scale.multiplyScalar(k);
    m.position.y -= box.min.y * k;
    if (m.userData.fly) m.position.y += 0.8;
    sc.height = 0.62 + size.y * k * 0.5;
    sc.dist = 14;
  }

  showcaseTower(id, level, skin = null) {
    const sc = this._ensureShowcase();
    const key = `t${id}${level}${skin || ''}`;
    if (sc.key === key) return;
    const changed = sc.id !== id;
    sc.key = key;
    sc.id = id;
    sc.subject.children.forEach(disposeOwned);
    sc.subject.clear();
    const m = buildTowerModel(id, level, { shadow: true, skin: skin || undefined });
    sc.subject.add(m);
    sc.model = m;
    sc.pop = 0;
    this._fitShowcase(m, 4.6);
    if (!changed) sc.pop = 0.001;
  }

  showcaseEnemy(id) {
    const sc = this._ensureShowcase();
    const key = `e${id}`;
    if (sc.key === key) return;
    sc.key = key;
    sc.id = id;
    sc.subject.children.forEach(disposeOwned);
    sc.subject.clear();
    const def = ENEMIES[id];
    const m = buildEnemyModel(id, def);
    m.traverse((o) => o.isMesh && (o.castShadow = true));
    m.userData.fly = !!def.flying;
    sc.subject.add(m);
    sc.model = m;
    sc.pop = 0.001;
    this._fitShowcase(m, def.boss ? 5.2 : def.mini ? 4.9 : 4.2);
    sc.walk = 0;
    markSeen(id);
  }

  _updateShowcase(dt) {
    const sc = this._ensureShowcase();
    sc.angle += dt * 0.35;
    const cam = this.camera;
    cam.fov = 35;
    cam.position.set(Math.sin(sc.angle) * sc.dist, sc.height + sc.dist * 0.32, Math.cos(sc.angle) * sc.dist);
    cam.lookAt(0, sc.height, 0);
    // frame subject inside the stage element
    const stage = this.screenEl && this.screenEl.querySelector('.lo-stage, .shop-stage, .codex-stage');
    if (stage) {
      const r = stage.getBoundingClientRect();
      const W = window.innerWidth, H = window.innerHeight;
      cam.setViewOffset(W, H, W / 2 - (r.left + r.width / 2), H / 2 - (r.top + r.height / 2) * 0.98, W, H);
    }
    if (sc.model) {
      sc.walk = (sc.walk || 0) + dt * 3;
      animate(sc.model, { t: performance.now() / 1000, walk: sc.walk, fire: 0 });
      if (sc.pop > 0) {
        sc.pop += dt;
        const k = Math.min(1, sc.pop / 0.5);
        const s = 1 + Math.sin(k * Math.PI * 2.5) * (1 - k) * 0.25;
        sc.subject.scale.set(s, 2 - s, s);
        if (k >= 1) { sc.pop = 0; sc.subject.scale.setScalar(1); }
      }
    }
    animate(sc.scene, { t: performance.now() / 1000 });
  }

  // ================================================================== matches
  disposeMatch() {
    this.audio.setTrack(null);
    if (this.match) {
      this.match.dispose();
      this.match = null;
    }
    if (this.hud) {
      this.hud.dispose();
      this.hud = null;
    }
    if (this.hover) {
      this.hover.dispose();
      this.hover = null;
    }
    this._clearPlacement();
    this.selected = null;
    if (this.selRing) this.selRing = null;
    for (const r of this.remote.values()) r.label && r.label.remove();
    this.remote.clear();
    for (const p of this.pings) p.label && p.label.remove();
    this.pings = [];
    this.scene = null;
    this.paused = false;
  }

  myLoadout() {
    if (this.coop) {
      const p = this.session.players.find((x) => x.id === this.session.myId);
      return ((p && p.loadout) || profile.loadout).filter((id) => TOWER_MAP[id] && !TOWER_MAP[id].archived).slice(0, 6);
    }
    return profile.loadout.slice(0, 6);
  }

  startSolo(sel) {
    if (!profile.loadout.length) return toast('Equip at least one tower in your Loadout first.', 'warn');
    this.coop = false;
    this.isHost = true;
    this.localId = 0;
    this._launch({ mapId: sel.map, modeId: sel.mode, mods: sel.mods, seed: (Math.random() * 1e9) | 0, players: [{ id: 0, name: profile.username || 'Player', color: PLAYER_COLORS[0], loadout: profile.loadout.slice(0, 6) }] });
  }

  _launch({ mapId, modeId, mods, seed, players }) {
    this.disposeMatch();
    this.setScreen(null, 'match');
    const scene = new THREE.Scene();
    this.scene = scene;
    this.localStats = { placedCat: {}, upgrades: 0 };
    const m = new Match({
      scene, engine: this.engine, camera: this.camera, mapId, modeId, players, localId: this.localId, isHost: this.isHost,
      seed, modifiers: mods, grass: this.settings.grass, shadows: this.settings.shadows > 0, audio: this.audio,
      net: this.coop ? this.session : null,
      onEvent: (type, data) => this._onMatchEvent(type, data),
    });
    m.live = true;
    m.autoSkip = this.isHost && !!this.settings.autoSkip;
    this.match = m;
    this.rig.orbit = null;
    this.rig.setMode('top');
    this.rig.reset();
    this.rig.target.set(0, 0, 2);
    this.rig.dist = 140;
    this.hud = new HUD(this);
    this.ui.appendChild(this.hud.el);
    this.hover = new HoverInfo(this);
    this.applyGraphics();
    this.audio.setMood('match');
    this.audio.setTrack(themeOf(m.map).music);
    this.hud.bannerShow(m.map.name, `${m.mode.name} · ${m.mode.waves === Infinity ? 'Endless' : m.mode.waves + ' waves'}`, m.mode.color);
    if (!this.coop) this.hud.chat.system('Tip: press 1–6 to pick a tower, Space to start the first wave, C for the free camera.');
    else this.hud.chat.system('Co-op match started. Enter to chat, V for quick chat, G to ping.');
  }

  hostLobby(sel) {
    this.coop = true;
    this.session.host({ name: profile.username || 'Host', loadout: profile.loadout.slice(0, 6), level: 1, map: sel.map, mode: sel.mode, mods: sel.mods }).then((res) => {
      if (!res.ok) {
        this.coop = false;
        return toast('Could not host: ' + (res.error || 'unknown error'), 'bad', 4000);
      }
      this.lobbyChat = null;
      this.showLobby();
      this.lobbyChat.system('Lobby created. Waiting for players…');
    });
  }

  joinLobby(ip, port) {
    toast('Connecting to ' + ip + '…');
    this.session.discover(false);
    this.session.join(ip, port, { name: profile.username || 'Player', loadout: profile.loadout.slice(0, 6), level: 1 }).then((res) => {
      if (!res.ok) return toast('Could not join: ' + (res.error || 'unknown error'), 'bad', 4000);
      this.coop = true;
      this.lobbyChat = null;
      this.showLobby();
      this.lobbyChat.system('Joined! Press Ready when you are set.');
    });
  }

  leaveLobby() {
    this.session.leave();
    this.coop = false;
    this.showMulti();
  }

  startHostedMatch() {
    this.session.startMatch((Math.random() * 1e9) | 0);
  }

  _startNet(msg) {
    this.coop = true;
    this.isHost = this.session.isHost;
    this.localId = this.session.myId;
    const players = msg.players.map((p) => ({ id: p.id, name: p.name, color: p.color, loadout: p.loadout }));
    this._launch({ mapId: msg.map, modeId: msg.mode, mods: msg.mods || [], seed: msg.seed, players });
  }

  returnToLobby() {
    this.disposeMatch();
    if (this.isHost) this.session.backToLobby();
    this.startAttract();
    this.showLobby();
  }

  quitMatch(fromResults) {
    const m = this.match;
    if (m && m.live && !m.over && !fromResults) this._finishMatch('lost', true);
    if (this.coop) {
      this.session.leave();
      this.coop = false;
    }
    this.disposeMatch();
    this.startAttract();
    this.showMenu();
  }

  act(a) {
    const m = this.match;
    if (!m || !m.live) return;
    if (this.isHost) m.action(this.localId, a);
    else this.session.sendGame({ t: 'act', a });
    if (a.a === 'place' && this.isHost) {}
  }

  toggleAutoSkip() {
    if (!this.isHost || !this.match) return;
    this.match.autoSkip = !this.match.autoSkip;
    this.settings.autoSkip = this.match.autoSkip;
    save();
  }

  toggleCamera() {
    const m = this.rig.toggle();
    toast(m === 'free' ? 'Free camera: WASD to fly, right-drag to look, Q/E down/up' : 'Top view camera', 'info', 1800);
  }

  pause() {
    if (!this.match || !this.match.live) return;
    if (!this.coop) this.paused = true;
    this._pauseModal = S.pauseMenu(this);
  }
  resume() {
    this.paused = false;
    this._pauseModal = null;
  }

  sendChat(text, q) {
    if (this.coop) this.session.sendChat(text, q);
    else if (this.hud) this.hud.chat.add({ id: 0, name: profile.username || 'You', color: PLAYER_COLORS[0], text, q });
    this.audio.play('chat');
  }

  // ================================================================== match events -> UI
  _onMatchEvent(type, d) {
    const hud = this.hud;
    const m = this.match;
    if (!hud || !m) return;
    switch (type) {
      case 'wave': {
        const boss = d.boss ? ENEMIES[d.boss] : null;
        if (d.kind === 'boss' && boss) {
          hud.bannerShow(`⚠ ${boss.name} ⚠`, m.mode.waves === Infinity ? `Wave ${d.wave}` : 'FINAL BOSS', '#ff5a4a');
          this.audio.setMood('boss');
        } else if (d.kind === 'mini' && boss) {
          hud.bannerShow(`Wave ${d.wave}`, `Miniboss: ${boss.name}`, '#ffb347');
          if (d.title) hud.feedAdd(`Wave ${d.wave}: ${d.title}`, '#ffb347');
        }
        else if (d.title) {
          hud.bannerShow(`Wave ${d.wave}`, d.title, d.color || '#ffffff', false);
          hud.feedAdd(`Wave ${d.wave}: ${d.title}`, d.color || '#ffffff');
        } else hud.bannerShow(`Wave ${d.wave}`, null, '#ffffff', false);
        if (d.kind !== 'boss') this.audio.setMood('match');
        break;
      }
      case 'clear':
        hud.feedAdd(`Wave ${d.wave} cleared · +$${d.bonus}`, '#8be05a');
        this.audio.play('coin');
        break;
      case 'debuff': {
        import('./data/modes.js').then(({ DEBUFFS }) => {
          const db = DEBUFFS.find((x) => x.id === d.id);
          hud.bannerShow(`${db.icon} Curse: ${db.name}`, db.desc, '#d98cff');
          hud.chat.system(`A curse falls upon you: ${db.name} (${db.desc}).`);
        });
        this.audio.play('curse');
        break;
      }
      case 'banner':
        hud.bannerShow(d.text, d.sub, d.color, !d.small);
        break;
      case 'toast':
        toast(d.text, 'warn', 1600);
        this.audio.play('error');
        break;
      case 'leak':
        if (m.lives / m.maxLives < 0.3) hud.feedAdd(`The Core is cracking! (${Math.ceil(m.lives)} left)`, '#ff5a4a');
        break;
      case 'placed': {
        const t = d.tower;
        if (!t) break;
        if (t.owner === this.localId) {
          this.localStats.placedCat[t.def.cat] = (this.localStats.placedCat[t.def.cat] || 0) + 1;
        } else if (this.coop) {
          const p = m.player(t.owner);
          hud.feedAdd(`${p ? p.name : '?'} placed ${t.def.name}`, hex(p ? p.color : 0xffffff));
        }
        break;
      }
      case 'upgraded': {
        const t = d.tower;
        if (!t) break;
        if (t.owner === this.localId) this.localStats.upgrades++;
        else if (this.coop) {
          const p = m.player(t.owner);
          hud.feedAdd(`${p ? p.name : '?'} upgraded ${t.def.name} to Lv ${t.level}`, hex(p ? p.color : 0xffffff));
        }
        hud.refreshInspector();
        break;
      }
      case 'sold':
        if (this.selected && this.selected.id === d.id) this.select(null);
        break;
      case 'changed':
        hud.refreshInspector();
        break;
      case 'boss':
        break;
      case 'end':
        this._finishMatch(d.result, false);
        break;
    }
  }

  _finishMatch(result, quitting) {
    const m = this.match;
    if (!m || m._finished) return;
    m._finished = true;
    const stats = { ...m.stats, placedCat: this.localStats.placedCat, myUpgrades: this.localStats.upgrades };
    const rewards = applyMatchResult({ modeId: m.modeId, mapId: m.map.id, result, wave: m.wave, modifiers: m.modifiers, coop: this.coop, stats, localId: this.localId });
    if (quitting) return;
    this.audio.play(result === 'won' ? 'win' : 'lose');
    this.audio.setMood('menu');
    if (this.hud) this.hud.bannerShow(result === 'won' ? 'VICTORY!' : 'DEFEAT', result === 'won' ? 'The Shape Core stands!' : 'The Shape Core has shattered…', result === 'won' ? '#ffd24a' : '#ff5a4a');
    if (result !== 'won' && this.match) {
      for (const c of this.match.world.cores || [this.match.world.core]) {
        this.match.fx.explosion({ x: c.position.x, y: 4, z: c.position.z }, 0x7fe8ff, 3);
        this.match.fx.debris({ x: c.position.x, y: 4, z: c.position.z }, [new THREE.Color(0x8ff4ff), new THREE.Color(0xe9e1cf)], 40, 10, 0.5, 2.5);
        c.visible = false;
      }
    }
    setTimeout(() => {
      if (this.match !== m) return;
      this._clearPlacement();
      this.select(null);
      const res = S.resultsScreen(this, {
        result, wave: m.wave, mode: m.mode, map: m.map, stats: m.stats, players: m.players, rewards, coop: this.coop, isHost: this.isHost,
        myDamage: m.stats.dmg[this.localId] || 0, myPlaced: m.stats.placed[this.localId] || Object.values(this.localStats.placedCat).reduce((a, b) => a + b, 0),
      });
      this.setScreen(res, 'match');
    }, 3200);
  }

  // ================================================================== session wiring
  _bindSession() {
    const s = this.session;
    s.on('lobby', () => this.renderLobby && this.screenEl && this.screenEl.classList.contains('lobby') && this.renderLobby());
    s.on('chat', (msg) => {
      if (this.lobbyChat) this.lobbyChat.add(msg);
      if (this.hud && this.coop) this.hud.chat.add(msg);
      if (msg.id !== s.myId) this.audio.play('chat');
    });
    s.on('start', (msg) => this._startNet(msg));
    s.on('toLobby', () => {
      if (this.match && this.match.live) {
        this.disposeMatch();
        this.startAttract();
      }
      this.showLobby();
    });
    s.on('closed', (reason) => {
      toast(reason || 'Disconnected', 'bad', 4000);
      this.coop = false;
      if (this.match && this.match.live) {
        this.disposeMatch();
        this.startAttract();
      }
      this.showMulti();
    });
    s.on('peerLeft', (id) => {
      const r = this.remote.get(id);
      if (r) this._dropRemote(id);
    });
    s.on('game', ({ from, m }) => this._onGameMsg(from, m));
  }

  _onGameMsg(from, msg) {
    const m = this.match;
    if (!m || !m.live) return;
    if (this.isHost) {
      if (msg.t === 'act') m.action(from, msg.a);
      else if (msg.t === 'cur') {
        this._updateRemote(from, msg);
        this.session.sendGame({ t: 'cur', id: from, x: msg.x, z: msg.z, h: msg.h, s: msg.s });
      } else if (msg.t === 'ping') {
        this._addPing(from, msg.x, msg.z);
        this.session.sendGame({ t: 'ping', id: from, x: msg.x, z: msg.z });
      }
    } else {
      if (msg.t === 'snap') {
        const now = performance.now();
        const dt = this._lastSnap ? (now - this._lastSnap) / 1000 : SNAP_INTERVAL;
        this._lastSnap = now;
        m.applySnapshot(msg.s, dt);
      } else if (msg.t === 'ev') {
        for (const ev of msg.l) m.handleEvent(ev, true);
      } else if (msg.t === 'cur') {
        if (msg.id !== this.localId) this._updateRemote(msg.id, msg);
      } else if (msg.t === 'ping') this._addPing(msg.id, msg.x, msg.z);
    }
  }

  // ================================================================== remote player indicators
  _updateRemote(id, d) {
    const m = this.match;
    if (!m) return;
    const p = m.player(id);
    if (!p) return;
    let r = this.remote.get(id);
    if (!r) {
      const g = new THREE.Group();
      const ring = new THREE.Mesh(G.ring, glow(p.color, 2.2));
      ring.scale.setScalar(2.2);
      ring.position.y = 0.15;
      const ring2 = new THREE.Mesh(G.ring, glow(p.color, 1.4));
      ring2.scale.setScalar(1.2);
      ring2.position.y = 0.16;
      const beam = new THREE.Mesh(G.cyl8, glow(p.color, 1.6, { opacity: 0.35 }));
      beam.scale.set(0.12, 6, 0.12);
      beam.position.y = 3;
      const tip = new THREE.Mesh(G.oct, glow(p.color, 2.5));
      tip.scale.setScalar(0.5);
      tip.position.y = 6.4;
      g.add(ring, ring2, beam, tip);
      m.root.add(g);
      const label = h('div.cursor-label', { style: { '--pc': hex(p.color) } }, p.name);
      this.hud && this.hud.cursors.appendChild(label);
      const sel = new THREE.Mesh(G.torus, glow(p.color, 2));
      sel.rotation.x = Math.PI / 2;
      sel.visible = false;
      m.root.add(sel);
      r = { g, ring, tip, label, sel, ghost: null, ghostType: null, pos: new THREE.Vector3(d.x, 0, d.z), goal: new THREE.Vector3(d.x, 0, d.z), color: p.color, action: '' };
      this.remote.set(id, r);
    }
    r.goal.set(d.x, 0, d.z);
    r.seen = performance.now();
    if (d.h !== r.ghostType) {
      if (r.ghost) { m.root.remove(r.ghost); disposeOwned(r.ghost); }
      r.ghost = null;
      r.ghostType = d.h || null;
      if (d.h && TOWER_MAP[d.h]) {
        const gm = buildTowerModel(d.h, 0, { shadow: false });
        const mat = ghostMaterial(p.color, 0.42);
        gm.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = false; } });
        const rr = new THREE.Mesh(G.ringThin, glow(p.color, 1.6));
        rr.scale.setScalar((TOWER_MAP[d.h].base.range || 3) * 2);
        rr.position.y = 0.12;
        gm.add(rr);
        r.ghost = gm;
        m.root.add(gm);
      }
      r.action = d.h ? `placing ${TOWER_MAP[d.h] ? TOWER_MAP[d.h].name : ''}` : '';
    }
    r.selId = d.s ?? null;
  }

  _dropRemote(id) {
    const r = this.remote.get(id);
    if (!r) return;
    if (this.match) {
      this.match.root.remove(r.g);
      if (r.ghost) { this.match.root.remove(r.ghost); disposeOwned(r.ghost); }
      this.match.root.remove(r.sel);
    }
    r.label.remove();
    this.remote.delete(id);
  }

  _addPing(id, x, z) {
    const m = this.match;
    if (!m) return;
    const p = m.player(id) || { color: 0xffffff, name: '?' };
    const g = new THREE.Group();
    const b = new Builder(g, { shadow: false });
    const dia = b.p('oct', p.color, [0, 3, 0], [0.9, 1.4, 0.9], null, { glow: 2.6 });
    b.a(dia, 'bob', { amp: 0.6, sp: 6 });
    b.a(dia, 'spin', { sp: 3 });
    g.position.set(x, 0, z);
    m.root.add(g);
    m.fx.ring({ x, y: 0, z }, p.color, 0.5, 5, 0.8, { y: 0.2, intensity: 2.4 });
    m.fx.ring({ x, y: 0, z }, p.color, 0.3, 3, 0.6, { y: 0.25, intensity: 2 });
    const label = h('div.ping-label', { style: { '--pc': hex(p.color) } }, '❗ ' + p.name);
    this.hud && this.hud.cursors.appendChild(label);
    this.pings.push({ g, label, t: 0, x, z });
    this.audio.play('ping', { x, z });
    if (this.hud) this.hud.feedAdd(`${p.name} pinged a location`, hex(p.color));
  }

  // ================================================================== placement & selection
  beginPlace(id) {
    const m = this.match;
    if (!m || !m.live || m.over) return;
    if (m.noSupport && TOWER_MAP[id].cat === 'support') return toast('Support towers are disabled by a modifier', 'warn');
    if (this.placing === id) return this._clearPlacement();
    this._clearPlacement();
    this.select(null);
    this.placing = id;
    const def = TOWER_MAP[id];
    // 1.6: the preview is the tower you will actually get, in your equipped skin. Where it can be built it keeps the
    // skin's own colours (slightly see-through); where it can't, it turns red.
    const gm = buildTowerModel(id, 0, { shadow: false, skin: equippedSkin(id) || undefined });
    this.ghostOk = ghostMaterial(0x7dff9a, 0.55);
    this.ghostBad = ghostMaterial(0xff4a5a, 0.55);
    const looks = new Map();
    gm.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = false;
      const src = o.material;
      let c = looks.get(src);
      if (!c) {
        const ud = src.userData; // skin bookkeeping can be circular, and clone() deep-copies userData through JSON
        src.userData = {};
        c = src.clone();
        src.userData = ud;
        c.onBeforeCompile = src.onBeforeCompile;
        if (src.customProgramCacheKey) c.customProgramCacheKey = src.customProgramCacheKey;
        c.transparent = true;
        c.opacity = Math.min(src.opacity ?? 1, 0.8);
        looks.set(src, c);
      }
      o.material = c;
      o.userData.ghostLook = c;
    });
    this.ghostMats = [...looks.values(), this.ghostOk, this.ghostBad];
    this.ghost = gm;
    const range = def.base.range || 0;
    if (range) {
      const disc = new THREE.Mesh(G.disc, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.12, depthWrite: false }));
      disc.scale.setScalar(range * 2);
      disc.position.y = 0.1;
      const ring = new THREE.Mesh(G.ringThin, glow(0xffffff, 1.8));
      ring.scale.setScalar(range * 2);
      ring.position.y = 0.12;
      gm.add(disc, ring);
      this.ghostRange = [disc, ring];
    }
    const foot = new THREE.Mesh(G.ring, glow(0x7dff9a, 2.2));
    foot.scale.setScalar(def.r * 2.2);
    foot.position.y = 0.14;
    gm.add(foot);
    this.ghostFoot = foot;
    m.root.add(gm);
    this.audio.play('ui');
    this.hud && this.hud.setHint(`Placing ${def.name} · $${fmt(m.costOf(id))} · Left click to build · Shift to keep placing · Right click to cancel`);
  }

  _clearPlacement() {
    if (this.ghost && this.match) { this.match.root.remove(this.ghost); disposeOwned(this.ghost); }
    if (this.ghostMats) for (const mt of this.ghostMats) mt.dispose();
    this.ghostMats = null;
    this.ghost = null;
    this.ghostFoot = null;
    this.ghostRange = null;
    this.placing = null;
    this.hud && this.hud.setHint('');
  }

  select(t) {
    this.selected = t;
    const m = this.match;
    if (this.selRing && m) {
      m.root.remove(this.selRing);
      this.selRing = null;
    }
    if (t && m) {
      const g = new THREE.Group();
      const r = t.range;
      if (r) {
        const disc = new THREE.Mesh(G.disc, new THREE.MeshBasicMaterial({ color: CATS[t.def.cat].color, transparent: true, opacity: 0.1, depthWrite: false }));
        disc.scale.setScalar(r * 2);
        disc.position.y = 0.1;
        const ring = new THREE.Mesh(G.ringThin, glow(CATS[t.def.cat].color, 2));
        ring.scale.setScalar(r * 2);
        ring.position.y = 0.12;
        g.add(disc, ring);
      }
      const sel = new THREE.Mesh(G.torus, glow(0xffffff, 2));
      sel.rotation.x = Math.PI / 2;
      sel.scale.setScalar(t.def.r * 2.3);
      sel.position.y = 0.3;
      g.add(sel);
      g.position.set(t.x, 0, t.z);
      g.userData.range = r;
      m.root.add(g);
      this.selRing = g;
      this.audio.play('ui');
    }
    this.hud && this.hud.showInspector(t);
  }

  _pickTower(clientX, clientY) {
    const m = this.match;
    if (!m) return null;
    this.engine.screenToNDC(clientX, clientY, this.ndc);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hits = this.raycaster.intersectObjects(m.towerGroup.children, true);
    for (const hit of hits) {
      const id = hit.object.userData.towerId;
      const t = id !== undefined && m.towerById.get(id);
      // only the tower itself counts: ground sigils, rings and orbiting parts (skins) spread far past its footprint,
      // and treating those as the tower made clicking the ground beside a tower re-select it instead of closing the menu
      if (t && Math.hypot(hit.point.x - t.x, hit.point.z - t.z) < t.def.r * 1.25 + 0.45) return t;
    }
    // fallback: a click right on a tower's footprint
    const p = this.mouse.ground;
    let best = null, bd = Infinity;
    for (const t of m.towers) {
      const d = Math.hypot(t.x - p.x, t.z - p.z);
      if (d < t.def.r + 0.3 && d < bd) { bd = d; best = t; }
    }
    return best;
  }

  _updateGround() {
    this.engine.screenToNDC(this.mouse.x, this.mouse.y, this.ndc);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    const hit = this.raycaster.ray.intersectPlane(this.plane, this.mouse.ground);
    return !!hit;
  }

  _typing() {
    const a = document.activeElement;
    return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA');
  }

  _bindInput() {
    const c = this.canvas;
    window.addEventListener('pointermove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
      this.mouse.onCanvas = e.target === c;
    });
    c.addEventListener('pointerdown', (e) => {
      const m = this.match;
      if (!m || !m.live || this.view !== 'match' || this.screenEl) return;
      this._downAt = { x: e.clientX, y: e.clientY, b: e.button };
      if (e.button === 2 && this.placing) {
        this._clearPlacement();
        this._cancelledRight = true;
      }
    });
    c.addEventListener('pointerup', (e) => {
      const m = this.match;
      if (!m || !m.live || this.view !== 'match' || this.screenEl) return;
      const d = this._downAt;
      this._downAt = null;
      // left drag does nothing else, so be forgiving about a hand that moves a little while clicking
      if (!d || Math.hypot(d.x - e.clientX, d.y - e.clientY) > (d.b === 0 ? 14 : 6)) return;
      if (e.button === 0) {
        this._updateGround();
        if (e.altKey) return this._ping();
        if (this.placing) {
          const p = this.mouse.ground;
          const chk = m.canPlace(this.placing, p.x, p.z, this.localId);
          if (!chk.ok) {
            toast(chk.reason, 'warn', 1200);
            this.audio.play('error');
            return;
          }
          this.act({ a: 'place', type: this.placing, x: p.x, z: p.z, skin: equippedSkin(this.placing) });
          if (!e.shiftKey) this._clearPlacement();
          return;
        }
        const t = this._pickTower(e.clientX, e.clientY);
        this.select(t);
      } else if (e.button === 2) {
        if (this._cancelledRight) { this._cancelledRight = false; return; }
        if (this.selected) this.select(null);
      }
    });
    window.addEventListener('keydown', (e) => {
      const m = this.match;
      if (e.code === 'Escape' && document.querySelector('.modal-wrap')) return;
      if (!m || !m.live || this.view !== 'match') return;
      if (this._typing()) return;
      if (this.screenEl) return;
      const hud = this.hud;
      if (hud && hud.wheel.open && /^Digit[1-8]$/.test(e.code)) {
        const q = QUICKCHAT[+e.code.slice(5) - 1];
        if (q) this.sendChat('', q.id);
        hud.wheel.hide();
        return;
      }
      switch (e.code) {
        case 'Digit1': case 'Digit2': case 'Digit3': case 'Digit4': case 'Digit5': case 'Digit6': {
          const id = this.myLoadout()[+e.code.slice(5) - 1];
          if (id) this.beginPlace(id);
          break;
        }
        case 'Escape':
          if (hud && hud.wheel.open) hud.wheel.hide();
          else if (this.placing) this._clearPlacement();
          else if (this.selected) this.select(null);
          else this.pause();
          break;
        case 'KeyU':
          if (this.selected && this.selected.owner === this.localId) this.act({ a: 'upgrade', id: this.selected.id });
          break;
        case 'KeyX':
        case 'Delete':
          if (this.selected && this.selected.owner === this.localId) {
            if (hud._sellArm === this.selected.id) { this.act({ a: 'sell', id: this.selected.id }); hud._sellArm = null; }
            else { hud._sellArm = this.selected.id; hud.refreshInspector(); }
          }
          break;
        case 'KeyT':
          if (this.selected && this.selected.owner === this.localId) {
            const modes = ['first', 'last', 'strong', 'weak', 'close'];
            this.act({ a: 'target', id: this.selected.id, mode: modes[(modes.indexOf(this.selected.targetMode) + 1) % modes.length] });
          }
          break;
        case 'KeyF':
          if (this.selected && this.selected.owner === this.localId) this.act({ a: 'ability', id: this.selected.id });
          break;
        case 'KeyC':
          this.toggleCamera();
          break;
        case 'Space':
          e.preventDefault();
          this.act({ a: 'skip' });
          break;
        case 'Enter':
          e.preventDefault();
          hud && hud.chat.focus();
          break;
        case 'KeyV':
          hud && hud.wheel.toggle();
          break;
        case 'KeyG':
          this._updateGround();
          this._ping();
          break;
        case 'KeyH':
          this.rig.reset();
          this.rig.setMode('top');
          break;
      }
    });
  }

  _ping() {
    const p = this.mouse.ground;
    if (this._pingCd && performance.now() - this._pingCd < 800) return;
    this._pingCd = performance.now();
    if (!this.coop) return this._addPing(this.localId, p.x, p.z);
    if (this.isHost) {
      this._addPing(this.localId, p.x, p.z);
      this.session.sendGame({ t: 'ping', id: this.localId, x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
    } else this.session.sendGame({ t: 'ping', x: +p.x.toFixed(2), z: +p.z.toFixed(2) });
  }

  // ================================================================== frame
  loop(now) {
    requestAnimationFrame((t) => this.loop(t));
    this.frame(now, false);
  }

  // Keeps the simulation + LAN sync alive while the window is hidden/minimised (rAF pauses there).
  _bindHidden() {
    const drive = () => {
      clearInterval(this._hiddenTimer);
      if (document.hidden) this._hiddenTimer = setInterval(() => this.frame(performance.now(), true), 33);
    };
    document.addEventListener('visibilitychange', drive);
    drive();
  }

  frame(now, hidden) {
    if (now - this._last < 4) return;
    const dt = Math.min(0.1, (now - this._last) / 1000);
    this._last = now;
    TIME.value += dt;
    this.fpsAvg += (1 / Math.max(0.001, dt) - this.fpsAvg) * 0.05;
    const typing = this._typing();
    if (this.view === 'gallery') {
      if (hidden) return;
      const g = this.gal;
      g.t += dt;
      g.fire = Math.max(0, g.fire - dt * 6);
      g.walk = (g.walk || 0) + dt * (g.walkSp ?? 2.5);
      let act = 0;
      if (g.castT > 0) {
        g.castT -= dt;
        const k = Math.min(1, 1 - g.castT / g.castDur);
        act = g.kind === 'stomp' ? (k < 0.82 ? Math.sin((k / 0.82) * Math.PI * 0.5) : 1 - (k - 0.82) / 0.18) : Math.sin(k * Math.PI);
      }
      for (const m of g.models) {
        if (m.userData.enemy) animate(m, { t: g.t, walk: g.walk, act, kind: g.kind, hit: 0, p2: !!g.p2 });
        else animate(m, { t: g.t, fire: g.fire, aim: g.aim, spin: g.t * 2 });
      }
      this.engine.render(g.scene, this.camera, dt);
      return;
    }
    if (this.view === 'showcase') {
      if (hidden) return;
      this._updateShowcase(dt);
      this.engine.render(this.sc.scene, this.camera, dt);
      return;
    }
    const m = this.match;
    if (!m) return;
    if (!this.paused) m.update(dt);
    // networking
    if (this.coop && m.live) {
      if (this.isHost) {
        if (m.events.length) {
          this.session.sendGame({ t: 'ev', l: m.events });
          m.events = [];
        }
        this._snapT -= dt;
        if (this._snapT <= 0) {
          this._snapT = SNAP_INTERVAL;
          this.session.sendGame({ t: 'snap', s: m.snapshot() });
        }
      }
      this._curT -= dt;
      if (this._curT <= 0 && this.mouse.onCanvas) {
        this._curT = 0.1;
        const g = this.mouse.ground;
        const msg = { t: 'cur', x: +g.x.toFixed(2), z: +g.z.toFixed(2), h: this.placing, s: this.selected ? this.selected.id : null };
        if (this.isHost) this.session.sendGame({ ...msg, id: this.localId });
        else this.session.sendGame(msg);
      }
    }
    // camera
    if (m.live) this.rig.bounds = { minX: BOUNDS.minX - 4, maxX: BOUNDS.maxX + 4, minZ: BOUNDS.minZ - 2, maxZ: BOUNDS.maxZ + 6 };
    this.rig.enabled = m.live && this.view === 'match' && !this.screenEl;
    this.rig.update(dt, m.fx.shake || 0, typing);
    m.fx.setScale && m.fx.setScale(this.engine.lowHeight, this.camera.fov);
    this.audio.setListener(this.rig.target.x, this.rig.target.z, this.rig.dist);
    if (m.live) this._frameMatch(dt);
    if (!hidden) this.engine.render(this.scene, this.camera, dt);
  }

  _frameMatch(dt) {
    const m = this.match;
    if (this.mouse.onCanvas || this.placing) this._updateGround();
    if (this.hover) this.hover.update(dt);
    // placement ghost
    if (this.ghost) {
      const p = this.mouse.ground;
      this.ghost.position.set(p.x, 0, p.z);
      const ok = m.canPlace(this.placing, p.x, p.z, this.localId).ok;
      if (this.ghost.userData.ok !== ok) {
        this.ghost.userData.ok = ok;
        this.ghost.traverse((o) => { if (o.isMesh && o.userData.ghostLook) o.material = ok ? o.userData.ghostLook : this.ghostBad; });
        if (this.ghostFoot) this.ghostFoot.material = glow(ok ? 0x7dff9a : 0xff4a5a, 2.2);
      }
      this.ghost.rotation.y += dt * 0.5;
    }
    // selection follows (range changes with buffs)
    if (this.selected) {
      if (!m.towerById.get(this.selected.id)) this.select(null);
      else if (this.selRing && Math.abs(this.selRing.userData.range - this.selected.range) > 0.05) this.select(this.selected);
    }
    if (this.selRing) this.selRing.children[this.selRing.children.length - 1].rotation.z += dt;
    // remote indicators
    const out = { x: 0, y: 0, z: 0 };
    const tmp = new THREE.Vector3();
    for (const [id, r] of this.remote) {
      r.pos.lerp(r.goal, Math.min(1, dt * 12));
      r.g.position.copy(r.pos);
      r.ring.rotation.z += dt * 2;
      r.tip.rotation.y += dt * 3;
      if (r.ghost) {
        r.ghost.position.copy(r.pos);
        r.ghost.rotation.y += dt * 0.5;
      }
      const t = r.selId !== null ? m.towerById.get(r.selId) : null;
      r.sel.visible = !!t;
      if (t) {
        r.sel.position.set(t.x, 0.4, t.z);
        r.sel.scale.setScalar(t.def.r * 2.6);
        r.sel.rotation.z += dt * 2;
      }
      tmp.set(r.pos.x, 7.2, r.pos.z);
      this.engine.worldToScreen(tmp, this.camera, out);
      r.label.style.transform = `translate(${out.x}px, ${out.y}px) translate(-50%, -100%)`;
      r.label.style.display = out.z > 1 ? 'none' : 'block';
      const act = r.action || (t ? `inspecting ${t.def.name}` : '');
      if (r.label.dataset.act !== act) {
        r.label.dataset.act = act;
        r.label.innerHTML = '';
        r.label.append(h('b', m.player(id)?.name || '?'), act ? h('small', act) : null);
      }
    }
    for (let i = this.pings.length - 1; i >= 0; i--) {
      const p = this.pings[i];
      p.t += dt;
      animate(p.g, { t: performance.now() / 1000 });
      tmp.set(p.x, 5, p.z);
      this.engine.worldToScreen(tmp, this.camera, out);
      p.label.style.transform = `translate(${out.x}px, ${out.y}px) translate(-50%, -100%)`;
      if (p.t > 3.5) {
        m.root.remove(p.g);
        p.label.remove();
        this.pings.splice(i, 1);
      }
    }
    if (this.hud) this.hud.update(dt);
  }
}
