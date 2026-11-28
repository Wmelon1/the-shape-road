// LAN networking. Transport = Electron TCP/UDP bridge (real LAN) or BroadcastChannel (browser dev,
// lets two tabs play together). Session = lobby protocol shared by host and clients.
import { VERSION_ID } from '../data/changelog.js';

export const PLAYER_COLORS = [0x4fc3ff, 0xff7a59, 0x8be05a, 0xd98cff];
export const QUICKCHAT = [
  { id: 'help', text: 'Help me!', icon: '🆘' },
  { id: 'nice', text: 'Nice one!', icon: '👍' },
  { id: 'save', text: 'Saving up cash.', icon: '💰' },
  { id: 'boss', text: 'Boss incoming!', icon: '👑' },
  { id: 'detect', text: 'We need detection!', icon: '👁️' },
  { id: 'air', text: 'Flying enemies!', icon: '🦋' },
  { id: 'ready', text: 'Ready! Skip the wave.', icon: '⏩' },
  { id: 'gg', text: 'Good game!', icon: '🎉' },
];

class BCTransport {
  constructor() {
    this.id = Math.random().toString(36).slice(2, 10);
    this.ch = new BroadcastChannel('shape-road-lan');
    this.cb = () => {};
    this.mode = null;
    this.peers = new Map(); // cid -> numeric id
    this.rev = new Map();
    this.next = 1;
    this.hostId = null;
    this.lastBeacon = 0;
    this.discovering = false;
    this.ch.onmessage = (m) => this._on(m.data);
  }
  _post(o) {
    this.ch.postMessage(o);
  }
  _on(o) {
    if (!o || o.from === this.id) return;
    if (o.k === 'beacon') {
      if (this.discovering) this.cb({ ev: 'found', ip: o.host, info: o.info });
      if (this.mode === 'client' && o.host === this.hostId) this.lastBeacon = performance.now();
      return;
    }
    if (this.mode === 'host' && o.host === this.id) {
      if (o.k === 'join') {
        const pid = this.next++;
        this.peers.set(o.from, pid);
        this.rev.set(pid, o.from);
        this._post({ k: 'joined', host: this.id, to: o.from, from: this.id });
        this.cb({ ev: 'peer-join', id: pid, address: 'tab:' + o.from });
      } else if (o.k === 'msg') {
        const pid = this.peers.get(o.from);
        if (pid) this.cb({ ev: 'msg', from: pid, data: o.data });
      } else if (o.k === 'leave') {
        const pid = this.peers.get(o.from);
        if (pid) {
          this.peers.delete(o.from);
          this.rev.delete(pid);
          this.cb({ ev: 'peer-leave', id: pid });
        }
      }
    } else if (this.mode === 'client' && o.host === this.hostId) {
      if (o.k === 'joined' && o.to === this.id && this._joinRes) {
        this._joinRes({ ok: true });
        this._joinRes = null;
      } else if (o.k === 'msg' && (o.to === this.id || o.to === 'all')) this.cb({ ev: 'msg', from: 0, data: o.data });
      else if (o.k === 'kick' && o.to === this.id) this.cb({ ev: 'disconnected' });
      else if (o.k === 'close') this.cb({ ev: 'disconnected' });
    }
  }
  onEvent(cb) {
    this.cb = cb;
  }
  async host(info) {
    this.stop();
    this.mode = 'host';
    this.info = info;
    this._beat = setInterval(() => this._post({ k: 'beacon', host: this.id, from: this.id, info: { ...this.info, players: this.peers.size + 1, port: 0 } }), 900);
    return { ok: true, port: 0, ips: ['this-browser'] };
  }
  hostInfo(info) {
    this.info = { ...this.info, ...info };
  }
  async join(ip) {
    this.stop();
    this.mode = 'client';
    this.hostId = ip;
    this.lastBeacon = performance.now();
    this._watch = setInterval(() => {
      if (performance.now() - this.lastBeacon > 5000) {
        clearInterval(this._watch);
        this.cb({ ev: 'disconnected' });
      }
    }, 1000);
    return new Promise((res) => {
      this._joinRes = res;
      this._post({ k: 'join', host: ip, from: this.id });
      setTimeout(() => {
        if (this._joinRes) {
          this._joinRes({ ok: false, error: 'No answer from host' });
          this._joinRes = null;
        }
      }, 3000);
    });
  }
  send(data, to) {
    if (this.mode === 'host') {
      const targets = to === undefined || to === null || to === 'all' ? ['all'] : (Array.isArray(to) ? to : [to]).map((p) => this.rev.get(p)).filter(Boolean);
      for (const t of targets) this._post({ k: 'msg', host: this.id, to: t, from: this.id, data });
    } else if (this.mode === 'client') this._post({ k: 'msg', host: this.hostId, from: this.id, data });
  }
  kick(pid) {
    const c = this.rev.get(pid);
    if (c) this._post({ k: 'kick', host: this.id, to: c, from: this.id });
  }
  async stop() {
    if (this.mode === 'host') this._post({ k: 'close', host: this.id, from: this.id });
    if (this.mode === 'client') this._post({ k: 'leave', host: this.hostId, from: this.id });
    clearInterval(this._beat);
    clearInterval(this._watch);
    this.mode = null;
    this.peers.clear();
    this.rev.clear();
    return true;
  }
  discover(on) {
    this.discovering = !!on;
  }
  async localIPs() {
    return ['this-browser'];
  }
}

class NativeTransport {
  constructor() {
    this.n = window.shapeNative.net;
    this.cb = () => {};
    this.n.onEvent((ev) => this.cb(ev));
  }
  onEvent(cb) {
    this.cb = cb;
  }
  host(info) {
    return this.n.host(info);
  }
  hostInfo(info) {
    this.n.hostInfo(info);
  }
  join(ip, port) {
    return this.n.join(ip, port);
  }
  send(data, to) {
    this.n.send(data, to);
  }
  kick(id) {
    this.n.kick(id);
  }
  stop() {
    return this.n.stop();
  }
  discover(on) {
    this.n.discover(on);
  }
  localIPs() {
    return this.n.localIPs();
  }
}

export function createTransport() {
  if (typeof window !== 'undefined' && window.shapeNative && window.shapeNative.net) return new NativeTransport();
  return new BCTransport();
}

/**
 * Session: lobby + message routing.
 * Events: lobby, chat, start, game (in-match message), closed(reason), found(list), peerLeft(id)
 */
export class Session {
  constructor(transport) {
    this.tr = transport;
    this.handlers = {};
    this.isHost = false;
    this.active = false;
    this.myId = 0;
    this.players = [];
    this.found = new Map();
    this.map = 'meadow';
    this.mode = 'normal';
    this.mods = [];
    this.inMatch = false;
    this.tr.onEvent((ev) => this._ev(ev));
  }

  on(name, fn) {
    this.handlers[name] = fn;
  }
  _fire(name, data) {
    if (this.handlers[name]) this.handlers[name](data);
  }

  _send(obj, to) {
    this.tr.send(typeof obj === 'string' ? obj : JSON.stringify(obj), to);
  }

  _ev(ev) {
    if (ev.ev === 'found') {
      this.found.set(ev.ip + ':' + (ev.info.port || 0), { ip: ev.ip, ...ev.info, seen: performance.now() });
      this._fire('found', [...this.found.values()]);
      return;
    }
    if (ev.ev === 'peer-join') return;
    if (ev.ev === 'peer-leave') {
      if (!this.isHost) return;
      const p = this.players.find((x) => x.id === ev.id);
      this.players = this.players.filter((x) => x.id !== ev.id);
      if (p) this.broadcastChat(null, `${p.name} left the game.`);
      this._pushLobby();
      this._fire('peerLeft', ev.id);
      return;
    }
    if (ev.ev === 'disconnected') {
      if (this.active && !this.isHost) {
        this.active = false;
        this._fire('closed', 'Disconnected from host');
      }
      return;
    }
    if (ev.ev !== 'msg') return;
    let m;
    try {
      m = typeof ev.data === 'string' ? JSON.parse(ev.data) : ev.data;
    } catch (e) {
      return;
    }
    if (!m || !m.t) return;
    if (this.isHost) this._hostMsg(ev.from, m);
    else this._clientMsg(m);
  }

  // ---------------------------------------------------------------- host
  async host({ name, loadout, level, map, mode, mods }) {
    const res = await this.tr.host({ name: name + "'s game", map, mode, version: VERSION_ID });
    if (!res.ok) return res;
    this.isHost = true;
    this.active = true;
    this.myId = 0;
    this.map = map;
    this.mode = mode;
    this.mods = mods || [];
    this.players = [{ id: 0, name, color: PLAYER_COLORS[0], ready: true, loadout, level, host: true }];
    this.ips = res.ips || [];
    this.port = res.port;
    this._pushLobby();
    return res;
  }

  setLobbyOptions({ map, mode, mods }) {
    if (!this.isHost) return;
    if (map) this.map = map;
    if (mode) this.mode = mode;
    if (mods) this.mods = mods;
    this.tr.hostInfo({ map: this.map, mode: this.mode });
    this._pushLobby();
  }

  _pushLobby() {
    const msg = { t: 'lobby', players: this.players, map: this.map, mode: this.mode, mods: this.mods, inMatch: this.inMatch };
    if (this.isHost) {
      this._send(msg);
      this._fire('lobby', msg);
    }
  }

  _hostMsg(from, m) {
    switch (m.t) {
      case 'hello': {
        if (m.ver !== VERSION_ID) return this._send({ t: 'reject', reason: `Version mismatch (host ${VERSION_ID}, you ${m.ver})` }, from);
        if (this.players.length >= 4) return this._send({ t: 'reject', reason: 'Game is full (4 players)' }, from);
        if (this.inMatch) return this._send({ t: 'reject', reason: 'A match is already in progress' }, from);
        const used = new Set(this.players.map((p) => p.color));
        const color = PLAYER_COLORS.find((c) => !used.has(c)) ?? PLAYER_COLORS[from % 4];
        let name = String(m.name || 'Player').slice(0, 16);
        if (this.players.some((p) => p.name === name)) name = name.slice(0, 13) + '#' + from;
        this.players.push({ id: from, name, color, ready: false, loadout: (m.loadout || []).slice(0, 6), level: m.level || 1 });
        this._send({ t: 'welcome', id: from, color }, from);
        this.broadcastChat(null, `${name} joined the game.`);
        this._pushLobby();
        break;
      }
      case 'ready': {
        const p = this.players.find((x) => x.id === from);
        if (p) p.ready = !!m.v;
        this._pushLobby();
        break;
      }
      case 'loadout': {
        const p = this.players.find((x) => x.id === from);
        if (p) p.loadout = (m.l || []).slice(0, 6);
        this._pushLobby();
        break;
      }
      case 'chat': {
        const p = this.players.find((x) => x.id === from);
        if (p) this.broadcastChat(p, String(m.text || '').slice(0, 160), m.q);
        break;
      }
      case 'bye': {
        this.players = this.players.filter((x) => x.id !== from);
        this._pushLobby();
        this._fire('peerLeft', from);
        break;
      }
      default:
        this._fire('game', { from, m });
    }
  }

  broadcastChat(p, text, q) {
    const msg = { t: 'chat', id: p ? p.id : -1, name: p ? p.name : '', color: p ? p.color : 0xaaaaaa, text, q };
    this._send(msg);
    this._fire('chat', msg);
  }

  allReady() {
    return this.players.every((p) => p.ready || p.host);
  }

  startMatch(seed) {
    if (!this.isHost) return;
    this.inMatch = true;
    const msg = { t: 'start', map: this.map, mode: this.mode, mods: this.mods, seed, players: this.players };
    this._send(msg);
    this._fire('start', msg);
  }

  backToLobby() {
    this.inMatch = false;
    for (const p of this.players) if (!p.host) p.ready = false;
    if (this.isHost) {
      this._send({ t: 'toLobby' });
      this._pushLobby();
    }
  }

  // ---------------------------------------------------------------- client
  async join(ip, port, { name, loadout, level }) {
    const res = await this.tr.join(ip, port);
    if (!res.ok) return res;
    this.isHost = false;
    this.active = true;
    this._pendingHello = { name, loadout, level };
    this._send({ t: 'hello', name, loadout, level, ver: VERSION_ID });
    return new Promise((resolve) => {
      this._joinWait = resolve;
      setTimeout(() => {
        if (this._joinWait) {
          this._joinWait({ ok: false, error: 'Host did not respond' });
          this._joinWait = null;
        }
      }, 5000);
    });
  }

  _clientMsg(m) {
    switch (m.t) {
      case 'welcome':
        this.myId = m.id;
        if (this._joinWait) {
          this._joinWait({ ok: true });
          this._joinWait = null;
        }
        break;
      case 'reject':
        if (this._joinWait) {
          this._joinWait({ ok: false, error: m.reason });
          this._joinWait = null;
        }
        this.active = false;
        this.tr.stop();
        break;
      case 'lobby':
        this.players = m.players;
        this.map = m.map;
        this.mode = m.mode;
        this.mods = m.mods || [];
        this._fire('lobby', m);
        break;
      case 'chat':
        this._fire('chat', m);
        break;
      case 'start':
        this.inMatch = true;
        this._fire('start', m);
        break;
      case 'toLobby':
        this.inMatch = false;
        this._fire('toLobby', m);
        break;
      default:
        this._fire('game', { from: 0, m });
    }
  }

  // ---------------------------------------------------------------- shared
  sendChat(text, q) {
    if (this.isHost) this.broadcastChat(this.players[0], text, q);
    else this._send({ t: 'chat', text, q });
  }
  setReady(v) {
    if (!this.isHost) this._send({ t: 'ready', v });
  }
  setLoadout(l) {
    if (this.isHost) {
      this.players[0].loadout = l;
      this._pushLobby();
    } else this._send({ t: 'loadout', l });
  }
  // in-match: client -> host, host -> all clients (or one)
  sendGame(obj, to) {
    this._send(obj, to);
  }
  kick(id) {
    if (!this.isHost) return;
    this.tr.kick(id);
  }
  async leave() {
    if (!this.active) return;
    if (!this.isHost) this._send({ t: 'bye' });
    this.active = false;
    this.inMatch = false;
    await this.tr.stop();
    this.players = [];
  }
  discover(on) {
    if (on) this.found.clear();
    this.tr.discover(on);
  }
}
