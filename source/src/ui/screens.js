// Menu screens: main menu, play setup, LAN, lobby, loadout, shop, bestiary, settings, changelog, results.
import { h, clear, fmt, fmtShards, hex, toast, modal, tooltip, confirmBox } from './dom.js';
import { TOWERS, TOWER_MAP, CATS, TIERS, TIER_ORDER, totalInvested, keyStats, upgradeChanges, towerStats, STARTERS, towerDps, dpsNote, loadoutGaps } from '../data/towers.js';
import { detectRow } from './hud.js';
import { ENEMIES, MODE_THEMES } from '../data/enemies.js';
import { MODES, MODE_ORDER, MODIFIERS, coopFor } from '../data/modes.js';
import { MAPS } from '../data/maps.js';
import { THEMES, themeOf } from '../data/themes.js';
import { Path } from '../world/path.js';
import { profile, save, level, levelProgress, ensureQuests, questText, claimQuest, dailyDeal, priceOf, buyTower, MAP_TIER_MUL, EGG_SHARDS, equipSkin, equippedSkin } from '../data/save.js';
import { CHANGELOG, VERSION } from '../data/changelog.js';
import { SKINS, SKIN_MAP, skinsFor, RARITIES } from '../data/skins.js';
import { towerIcon, enemyIcon } from './icons.js';
import { skinPicker } from './skins_screen.js';
import { ChatPanel } from './chat.js';
import { PLAYER_COLORS } from '../net/net.js';

const LOGO_SHAPES = ['▲', '●', '■', '◆', '⬟', '★'];

function shardIcon() {
  return h('span.shard-ico', '◆');
}

// Distinct road ends (each one is a Shape Core).
export function mapExits(map, paths = map.paths.map((c) => new Path(c, 2))) {
  const out = [];
  for (const P of paths) {
    const e = P.pts[P.pts.length - 1];
    if (!out.some((o) => Math.hypot(o.x - e.x, o.z - e.z) < 3)) out.push(e);
  }
  return out;
}

export function mapSVG(map, w = 220, hgt = 150) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-50 -34 100 68');
  svg.setAttribute('width', w);
  svg.setAttribute('height', hgt);
  svg.classList.add('map-svg');
  const add = (tag, attrs) => {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    svg.appendChild(e);
    return e;
  };
  const T = themeOf(map).thumb;
  add('rect', { x: -50, y: -34, width: 100, height: 68, fill: T.ground });
  for (let i = 0; i < 18; i++) add('circle', { cx: ((i * 37) % 100) - 50, cy: ((i * 53) % 68) - 34, r: 4 + (i % 3) * 2, fill: i % 2 ? T.g2 : T.g3, opacity: 0.6 });
  if (map.theme === 'clockwork') for (let x = -48; x < 50; x += 8) add('line', { x1: x, y1: -34, x2: x, y2: 34, stroke: '#6b7078', 'stroke-width': 0.4 });
  for (const p of map.ponds || []) add('ellipse', { cx: p.x, cy: p.z, rx: p.rx, ry: p.rz, fill: T.liquid, stroke: T.shore, 'stroke-width': 0.8 });
  for (const r of map.rivers || []) {
    const P = new Path(r.pts, 2);
    add('polyline', { points: P.pts.map((q) => `${q.x},${q.z}`).join(' '), fill: 'none', stroke: T.liquid, 'stroke-width': r.w, 'stroke-linecap': 'round' });
  }
  const paths = map.paths.map((c) => new Path(c, 2));
  for (const P of paths) add('polyline', { points: P.pts.map((q) => `${q.x},${q.z}`).join(' '), fill: 'none', stroke: T.roadEdge, 'stroke-width': 5, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  for (const P of paths) add('polyline', { points: P.pts.map((q) => `${q.x},${q.z}`).join(' '), fill: 'none', stroke: T.road, 'stroke-width': 3.2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  for (const P of paths) {
    const a = P.pts[0];
    add('circle', { cx: Math.max(-47, Math.min(47, a.x)), cy: Math.max(-31, Math.min(31, a.z)), r: 3, fill: '#c46cff', stroke: '#fff', 'stroke-width': 0.8 });
  }
  for (const e of mapExits(map, paths)) add('polygon', { points: `${e.x},${e.z - 4} ${e.x + 3},${e.z} ${e.x},${e.z + 4} ${e.x - 3},${e.z}`, fill: '#7fe8ff', stroke: '#fff', 'stroke-width': 0.8 });
  return svg;
}

export function topBar(app, title, back) {
  return h('div.screen-top',
    h('button.btn.back', { onclick: back }, '← Back'),
    h('div.screen-title', title),
    h('div.chip-shards', shardIcon(), h('span', fmtShards(profile.shards)))
  );
}

// ================================================================== MAIN MENU
export function mainMenu(app) {
  const name = profile.username || 'Player';
  const L = level();
  const logo = h('div.logo',
    h('div.logo-shapes', LOGO_SHAPES.map((s, i) => h('span', { style: { animationDelay: i * 0.15 + 's' } }, s))),
    h('div.logo-main', ...'THE SHAPE'.split('').map((c, i) => h('span.l' + (i % 6), c === ' ' ? ' ' : c))),
    h('div.logo-road', 'ROAD')
  );
  // Easter egg: click the title 5 times quickly to unlock every tower (and, since 1.5, a mountain of Shards).
  let taps = 0, tapT = 0;
  logo.addEventListener('click', () => {
    const now = performance.now();
    taps = now - tapT < 1500 ? taps + 1 : 1;
    tapT = now;
    logo.classList.remove('tap');
    void logo.offsetWidth;
    logo.classList.add('tap');
    if (taps < 5) return;
    taps = 0;
    const missing = TOWERS.filter((t) => !profile.owned.includes(t.id));
    for (const t of missing) profile.owned.push(t.id);
    const rich = profile.shards >= EGG_SHARDS;
    profile.shards = Math.max(profile.shards, EGG_SHARDS);
    save();
    app.audio.play(missing.length || !rich ? 'upgrade' : 'ping');
    logo.classList.add('secret');
    toast(missing.length ? `✦ Secret found! All ${TOWERS.length} towers unlocked and 99,999,999,999,999,999,999,999 Shards ✦` : '✦ The shapes already answer to you. Your Shards are endless ✦', 'good', 3800);
    app.showMenu();
  });
  const btn = (text, sub, fn, cls = '') => {
    const b = h('button.menu-btn' + cls, { onclick: () => { app.audio.play('ui'); fn(); }, onmouseenter: () => app.audio.play('hover') }, h('span.mb-text', text), sub ? h('span.mb-sub', sub) : null);
    return b;
  };
  const q = ensureQuests();
  const questList = h('div.quests', h('div.panel-title', '📜 Daily Quests'), q.list.map((it, i) => {
    const done = it.progress >= it.target;
    return h('div.quest' + (it.claimed ? '.claimed' : done ? '.done' : ''),
      h('div.q-text', questText(it)),
      h('div.q-bar', h('i', { style: { width: (100 * it.progress) / it.target + '%' } })),
      h('div.q-foot', h('span', `${fmt(it.progress)} / ${fmt(it.target)}`),
        it.claimed ? h('span.q-claimed', '✔ Claimed') : done ? h('button.btn.tiny.go', { onclick: () => { const r = claimQuest(i); if (r) { toast(`+${r} Shards!`, 'good'); app.audio.play('coin'); app.showMenu(); } } }, `Claim ${it.reward}◆`) : h('span.q-reward', `${it.reward}◆`))
    );
  }));
  const el = h('div.screen.main-menu',
    h('div.menu-left', logo,
      h('div.menu-buttons',
        btn('Play', 'Solo', () => app.showPlay(false), '.primary'),
        btn('Multiplayer', 'LAN co-op', () => app.showMulti()),
        btn('Loadout', `${profile.loadout.length}/6 towers`, () => app.showLoadout()),
        btn('Shop', `${profile.owned.length}/${TOWERS.length} owned`, () => app.showShop()),
        btn('Skins', `${profile.skins.owned.length}/${SKINS.length} collected`, () => app.showSkins()),
        btn('Bestiary', 'Know your foes', () => app.showCodex()),
        btn('Settings', null, () => app.showSettings()),
        app.native ? btn('Quit', null, () => app.quit(), '.quit') : null
      )
    ),
    h('div.menu-right',
      h('div.profile-card',
        h('div.pc-avatar', name.slice(0, 1).toUpperCase()),
        h('div.pc-info',
          h('div.pc-name', name, h('button.edit', { title: 'Change username', onclick: () => app.askUsername(false) }, '✎')),
          h('div.pc-level', `Level ${L}`, h('div.pc-bar', h('i', { style: { width: levelProgress() * 100 + '%' } })))
        ),
        h('div.pc-shards', shardIcon(), fmtShards(profile.shards))
      ),
      questList,
      h('div.records', h('div.panel-title', '🏆 Records'),
        h('div.rec-grid', MODE_ORDER.map((m) => h('div.rec', h('span', { style: { color: MODES[m].color } }, MODES[m].name), h('b', m === 'endless' ? `Best wave ${Math.max(0, ...Object.entries(profile.best).filter(([k]) => k.endsWith('|endless')).map(([, v]) => v), 0)}` : `${profile.wins[m] || 0} wins`))))
      )
    ),
    h('div.version-tag', h('span', `v${VERSION}`), h('button.link', { onclick: () => app.showChangelog() }, 'Changelog'))
  );
  return el;
}

// ================================================================== PLAY SETUP
export function playScreen(app, { lobbyEdit = false, onDone } = {}) {
  const st = app.playSel || (app.playSel = { mode: 'normal', map: 'meadow', mods: [] });
  const el = h('div.screen.play');
  const render = () => {
    clear(el);
    const modes = h('div.mode-row', MODE_ORDER.map((id) => {
      const M = MODES[id];
      const theme = MODE_THEMES[M.enemies];
      return h('button.mode-card' + (st.mode === id ? '.sel' : ''), { style: { '--mc': M.color }, onclick: () => { st.mode = id; app.audio.play('ui'); render(); } },
        h('div.mc-name', M.name),
        h('div.mc-waves', M.waves === Infinity ? '∞ waves' : `${M.waves} waves`),
        h('div.mc-theme', theme ? theme.name : 'Every family'),
        h('div.mc-desc', M.desc),
        h('div.mc-reward', id === 'endless' ? `${M.shards.perWave}◆ per wave` : `Win: ${M.shards.win}◆`)
      );
    }));
    const mapCard = (m) => {
      const best = profile.best[`${m.id}|${st.mode}`];
      const clearedMap = profile.cleared[`${m.id}|${st.mode}`];
      return h('button.map-card' + (st.map === m.id ? '.sel' : ''), { onclick: () => { st.map = m.id; app.audio.play('ui'); render(); } },
        mapSVG(m, 200, 136),
        h('div.map-name', m.name, clearedMap ? h('span.cleared', '✔') : null),
        h('div.map-meta', h('span.stars', '★'.repeat(m.tier) + '☆'.repeat(5 - m.tier)), m.paths.length > 1 ? h('span.two', `${m.paths.length} roads`) : null, mapExits(m).length > 1 ? h('span.two.exits', `${mapExits(m).length} exits`) : null, best ? h('span.best', `best ${best}`) : null)
      );
    };
    const maps = h('div.map-themes', Object.values(THEMES).map((th) => {
      const list = MAPS.filter((m) => themeOf(m).id === th.id);
      return h('div.map-theme', h('div.map-theme-name', th.name, h('small', `${list.length} maps`)), h('div.map-grid', list.map(mapCard)));
    }));
    const sel = MAPS.find((m) => m.id === st.map);
    const mods = h('div.mods', MODIFIERS.map((md) => h('label.mod' + (st.mods.includes(md.id) ? '.on' : ''), { onclick: (e) => { e.preventDefault(); st.mods = st.mods.includes(md.id) ? st.mods.filter((x) => x !== md.id) : [...st.mods, md.id]; render(); } },
      h('span.box'), h('b', md.name), h('span', md.desc), h('em', `+${Math.round(md.bonus * 100)}%◆`))));
    const lo = h('div.lo-preview', profile.loadout.map((id) => h('img', { src: towerIcon(id), title: TOWER_MAP[id].name })), profile.loadout.length < 6 ? h('span.lo-empty', `${6 - profile.loadout.length} empty`) : null,
      h('button.btn.small.ghost', { onclick: () => app.showLoadout(() => app.showPlay(app.playLobby, true)) }, 'Edit'));
    const mult = (MAP_TIER_MUL[sel.tier] * (1 + st.mods.reduce((a, id) => a + MODIFIERS.find((x) => x.id === id).bonus, 0))).toFixed(2);
    const go = lobbyEdit
      ? h('button.btn.go.big', { onclick: () => { app.session.setLobbyOptions({ map: st.map, mode: st.mode, mods: st.mods }); onDone && onDone(); } }, 'Apply to Lobby ✓')
      : app.playLobby
        ? h('button.btn.go.big', { onclick: () => app.hostLobby(st) }, 'Create LAN Lobby ▶')
        : h('button.btn.go.big', { onclick: () => app.startSolo(st) }, 'Start Match ▶');
    el.append(
      topBar(app, lobbyEdit ? 'Lobby Settings' : app.playLobby ? 'Host a LAN Game' : 'Play', () => (lobbyEdit ? onDone() : app.playLobby ? app.showMulti() : app.showMenu())),
      h('div.play-body',
        h('div.section-title', '1 · Choose a mode'), modes,
        h('div.section-title', '2 · Choose a map'), maps,
        h('div.play-foot',
          h('div.pf-col', h('div.section-title', '3 · Challenge modifiers (optional)'), mods),
          h('div.pf-col.right',
            h('div.section-title', 'Your loadout'), lo,
            loadoutGaps(profile.loadout).map((w) => h('div.lo-warn', '⚠ ' + w)),
            h('div.sel-summary', h('b', MODES[st.mode].name), ' on ', h('b', sel.name), h('div.mult', `Shard multiplier ×${mult}`)),
            go
          )
        )
      )
    );
  };
  render();
  return el;
}

// ================================================================== MULTIPLAYER
export function multiScreen(app) {
  const el = h('div.screen.multi');
  let ipInput;
  const list = h('div.server-list', h('div.empty', 'Searching your network for games…'));
  const renderList = (games) => {
    clear(list);
    const fresh = games.filter((g) => performance.now() - g.seen < 4000);
    if (!fresh.length) {
      list.append(h('div.empty', 'No games found yet. Make sure the host is on the same network.'));
      return;
    }
    for (const g of fresh) {
      list.append(h('div.server',
        h('div.sv-name', g.name || 'Game'),
        h('div.sv-meta', `${(MODES[g.mode] || {}).name || g.mode} · ${(MAPS.find((m) => m.id === g.map) || {}).name || g.map} · ${g.players || 1}/4 players`),
        h('div.sv-ip', g.ip + (g.port ? ':' + g.port : '')),
        h('button.btn.go.small', { onclick: () => app.joinLobby(g.ip, g.port) }, 'Join')
      ));
    }
  };
  app.session.on('found', renderList);
  app.session.discover(true);
  const ipsBox = h('div.my-ips', 'Your IP: …');
  if (app.transport.localIPs) app.transport.localIPs().then((ips) => (ipsBox.textContent = 'Your LAN IP: ' + (ips.join(', ') || 'unknown')));
  el.append(
    topBar(app, 'Multiplayer · LAN', () => { app.session.discover(false); app.showMenu(); }),
    h('div.multi-body',
      h('div.multi-col',
        h('div.big-card',
          h('div.bc-title', '🏠 Host a game'),
          h('p', 'Create a lobby on this computer. Friends on the same Wi-Fi or LAN can find it automatically. Up to 4 players.'),
          h('button.btn.go.big', { onclick: () => { app.session.discover(false); app.showPlay(true); } }, 'Host Game'),
          ipsBox,
          app.native ? h('p.note', 'Windows may ask to allow The Shape Road through the firewall the first time you host. Allow it on private networks.') : h('p.note', 'Browser test mode: open a second tab to play together.')
        )
      ),
      h('div.multi-col',
        h('div.big-card',
          h('div.bc-title', '🔎 Join a game'),
          list,
          h('div.manual', (ipInput = h('input.text', { placeholder: 'Host IP, e.g. 192.168.1.20' })), h('button.btn.small', { onclick: () => ipInput.value.trim() && app.joinLobby(ipInput.value.trim().split(':')[0], +(ipInput.value.split(':')[1] || 0) || undefined) }, 'Connect'))
        )
      )
    )
  );
  return el;
}

// ================================================================== LOBBY
export function lobbyScreen(app) {
  const s = app.session;
  const el = h('div.screen.lobby');
  const chat = app.lobbyChat || (app.lobbyChat = new ChatPanel({ onSend: (t) => s.sendChat(t), onQuick: (q) => s.sendChat('', q) }));
  const playersBox = h('div.lobby-players');
  const info = h('div.lobby-info');
  const actions = h('div.lobby-actions');
  const me = () => s.players.find((p) => p.id === s.myId);
  const render = () => {
    clear(playersBox);
    for (let i = 0; i < 4; i++) {
      const p = s.players[i];
      if (!p) {
        playersBox.append(h('div.lp.empty', h('div.lp-name', 'Waiting for player…')));
        continue;
      }
      playersBox.append(h('div.lp' + (p.ready || p.host ? '.ready' : ''), { style: { '--pc': hex(p.color) } },
        h('div.lp-av', p.name.slice(0, 1).toUpperCase()),
        h('div.lp-main', h('div.lp-name', p.name, p.host ? h('span.tag', 'HOST') : null, p.id === s.myId ? h('span.tag.you', 'YOU') : null), h('div.lp-lv', `Level ${p.level || 1}`),
          h('div.lp-lo', (p.loadout || []).map((id) => (TOWER_MAP[id] ? h('img', { src: towerIcon(id), title: TOWER_MAP[id].name }) : null)))),
        h('div.lp-state', p.host ? '👑' : p.ready ? '✔ Ready' : '… Not ready'),
        s.isHost && !p.host ? h('button.btn.tiny.warn', { onclick: () => s.kick(p.id) }, 'Kick') : null
      ));
    }
    clear(info);
    const map = MAPS.find((m) => m.id === s.map) || MAPS[0];
    info.append(mapSVG(map, 260, 176), h('div.li-text', h('div.li-map', map.name), h('div.li-mode', { style: { color: MODES[s.mode].color } }, MODES[s.mode].name + (MODES[s.mode].waves === Infinity ? '' : ` · ${MODES[s.mode].waves} waves`)),
      (s.mods || []).length ? h('div.li-mods', 'Modifiers: ' + s.mods.map((id) => MODIFIERS.find((x) => x.id === id).name).join(', ')) : null,
      (() => {
        const n = Math.max(1, s.players.length), c = coopFor(n);
        return h('div.li-coop', n > 1
          ? `${n} players: enemies ×${c.hp} health · each player gets ${Math.round(c.econ * 100)}% cash · max ${c.cap} towers each`
          : `Solo: max ${c.cap} towers`);
      })(),
      s.isHost ? h('button.btn.small.ghost', { onclick: () => app.showLobbyEdit() }, 'Change map / mode') : null));
    clear(actions);
    const m = me();
    actions.append(
      h('button.btn.ghost', { onclick: () => app.showLoadout(() => app.showLobby()) }, 'Edit Loadout'),
      s.isHost
        ? h('button.btn.go.big' + (s.allReady() ? '' : '.disabled'), { onclick: () => (s.allReady() ? app.startHostedMatch() : toast('Waiting for everyone to be ready', 'warn')) }, s.players.length > 1 ? 'Start Match ▶' : 'Start (solo) ▶')
        : h('button.btn.big' + (m && m.ready ? '.ghost' : '.go'), { onclick: () => s.setReady(!(m && m.ready)) }, m && m.ready ? 'Not ready' : 'Ready ✔'),
      h('button.btn.warn', { onclick: () => app.leaveLobby() }, 'Leave')
    );
  };
  app.renderLobby = render;
  render();
  el.append(
    h('div.screen-top', h('div.screen-title', 'Lobby'), h('div.lobby-ip', s.isHost ? `Hosting on ${(s.ips || []).join(', ') || 'this PC'}${s.port ? ':' + s.port : ''}` : 'Connected')),
    h('div.lobby-body', h('div.lobby-left', playersBox, actions), h('div.lobby-right', info, h('div.panel-title', '💬 Chat'), chat.el))
  );
  return el;
}

// ================================================================== LOADOUT
export function loadoutScreen(app, back) {
  const el = h('div.screen.loadout');
  let sel = profile.loadout[0] || 'pellet';
  let lvl = 0;
  const render = () => {
    clear(el);
    const slots = h('div.lo-slots', Array.from({ length: 6 }, (_, i) => {
      const id = profile.loadout[i];
      if (!id) return h('div.lo-slot.empty', h('span', 'Empty'));
      const def = TOWER_MAP[id];
      return h('button.lo-slot', { style: { '--cat': CATS[def.cat].color }, onclick: () => { sel = id; lvl = 0; render(); } },
        h('img', { src: towerIcon(id, 0, equippedSkin(id)) }), h('div.ls-name', def.name), h('div.ls-x', { onclick: (e) => { e.stopPropagation(); profile.loadout = profile.loadout.filter((x) => x !== id); save(); app.session.active && app.session.setLoadout(profile.loadout); render(); } }, '✕'));
    }));
    const grid = h('div.lo-grid', Object.keys(CATS).map((c) => h('div.lo-cat',
      h('div.cat-title', { style: { color: CATS[c].color } }, CATS[c].name, h('small', CATS[c].desc)),
      h('div.lo-cards', byTier(TOWERS.filter((t) => t.cat === c && !t.archived)).map((t) => {
        const owned = profile.owned.includes(t.id);
        const eq = profile.loadout.includes(t.id);
        const card = h('button.tcard' + (owned ? '' : '.locked') + (eq ? '.eq' : '') + (sel === t.id ? '.sel' : ''), { style: { '--cat': CATS[c].color }, onclick: () => { sel = t.id; lvl = 0; render(); }, ondblclick: () => toggle(t.id) },
          tierTag(t), h('img', { src: towerIcon(t.id, 0, equippedSkin(t.id)) }), h('div.tc-name', t.name), owned ? (eq ? h('div.tc-eq', 'Equipped') : null) : h('div.tc-lock', '🔒 ' + priceOf(t.id) + '◆'));
        return card;
      }))
    )), archivedSection((id) => { sel = id; lvl = 0; render(); }, sel));
    const def = TOWER_MAP[sel];
    const owned = profile.owned.includes(sel);
    const eq = profile.loadout.includes(sel);
    app.showcaseTower(sel, lvl, equippedSkin(sel));
    const detail = h('div.lo-detail',
      h('div.ld-name', def.name, h('span.ld-cat', { style: { background: CATS[def.cat].color } }, CATS[def.cat].name), tierChip(def)),
      h('div.ld-desc', def.desc),
      tierNote(def),
      def.archived ? null : skinPicker(app, sel, () => render()),
      h('div.ld-slider', h('span', `Preview level: ${lvl}/${def.ups.length}`), (() => {
        const r = h('input', { type: 'range', min: 0, max: def.ups.length, value: lvl });
        r.addEventListener('input', () => { lvl = +r.value; render(); });
        return r;
      })()),
      dpsBlock(def, lvl),
      detectRow(def, lvl),
      h('div.ld-stats', keyStats(def, lvl).map(([k, v]) => h('div.st', h('span', k), h('b', v)))),
      h('div.ld-ups', def.ups.map((u, i) => h('div.ld-up' + (i < lvl ? '.on' : ''), { onclick: () => { lvl = i + 1; render(); } }, h('b', `Lv ${i + 1} · ${u.name}`), h('span', `$${fmt(u.cost)}`), h('div.ld-ch', upgradeChanges(def, i).join(' · '))))),
      def.ability ? h('div.ld-ability', `⚡ Ability: ${def.ability.name} (Lv ${def.ability.minLevel}+) — ${def.ability.desc}`) : null,
      costLine(def),
      def.archived
        ? h('div.archived-note', '🗄 Archived: ' + def.archived + ' It can no longer be equipped.')
        : owned
        ? h('button.btn.big' + (eq ? '.warn' : '.go') + (!eq && profile.loadout.length >= 6 ? '.disabled' : ''), { onclick: () => toggle(sel) }, eq ? 'Unequip' : profile.loadout.length >= 6 ? 'Loadout full (6/6)' : 'Equip')
        : h('button.btn.big.go', { onclick: () => app.showShop(sel) }, `Unlock in Shop · ${priceOf(sel)}◆`)
    );
    const gaps = loadoutGaps(profile.loadout).map((w) => h('div.lo-warn', '⚠ ' + w));
    el.append(topBar(app, `Loadout ${profile.loadout.length}/6`, () => (back ? back() : app.showMenu())), h('div.lo-body', h('div.lo-left', slots, gaps, grid), h('div.lo-stage'), detail));
  };
  const toggle = (id) => {
    if (!profile.owned.includes(id) || TOWER_MAP[id].archived) return;
    if (profile.loadout.includes(id)) profile.loadout = profile.loadout.filter((x) => x !== id);
    else if (profile.loadout.length < 6) profile.loadout.push(id);
    else return toast('Your loadout is full. Remove a tower first.', 'warn');
    save();
    app.audio.play('ui');
    if (app.session.active) app.session.setLoadout(profile.loadout);
    render();
  };
  render();
  return el;
}

// DPS at a level next to max-level DPS, plus air/ground multipliers worth knowing before you buy.
function dpsBlock(def, lvl) {
  const max = def.ups.length;
  const d = towerDps(def, lvl), dm = towerDps(def, max);
  if (d == null && dm == null) return null; // supports and other non-attackers
  const f = (v) => (v == null ? '—' : fmt(Math.round(v)));
  const note = dpsNote(def, lvl);
  return h('div.ld-dps',
    h('div.dps-cell', h('span', lvl === max ? 'DPS (max level)' : `DPS at Lv ${lvl}`), h('b', d == null ? 'No damage' : f(d))),
    lvl === max ? null : h('div.dps-cell', h('span', `DPS at max (Lv ${max})`), h('b', dm == null ? '—' : f(dm))),
    h('div.dps-note', 'Damage per second to one enemy' + (note ? ' · ' + note : '')));
}

// Value tier (1.7): small tag on cards, a chip by the name, and a line saying what the tier means.
const tierOf = (def) => (def && TIERS[def.tier]) || null;
const byTier = (list) => [...list].sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier) || a.cost - b.cost);
function tierTag(def) {
  const t = tierOf(def);
  return t ? h('div.tc-tier', { style: { '--tier': t.color }, title: t.desc }, t.name) : null;
}
function tierChip(def) {
  const t = tierOf(def);
  return t ? h('span.ld-tier', { style: { '--tier': t.color }, title: t.desc }, t.name) : null;
}
function tierNote(def) {
  const t = tierOf(def);
  return t ? h('div.ld-tiernote', { style: { '--tier': t.color } }, h('b', t.name + ' tower: '), t.desc) : null;
}
// Placement cost, what it costs fully upgraded, and the per-player limit.
function costLine(def) {
  return h('div.ld-cost', `Placement cost $${fmt(def.cost)}`, h('span.ld-total', ` · Fully upgraded $${fmt(totalInvested(def, def.ups.length))}`),
    def.limit ? h('span.ld-limit', `Max ${def.limit} per player`) : null);
}

// Greyed-out list of archived towers (shop and loadout), still selectable to read about them.
function archivedSection(pick, sel) {
  const list = TOWERS.filter((t) => t.archived);
  if (!list.length) return null;
  return h('div.archived-sec',
    h('div.cat-title', 'Archived', h('small', 'Retired towers. Not sold and not usable in matches.')),
    h('div.lo-cards', list.map((t) => h('button.tcard.archived' + (sel === t.id ? '.sel' : ''), { onclick: () => pick(t.id) },
      h('img', { src: towerIcon(t.id) }), h('div.tc-name', t.name), h('div.tc-lock', 'Archived')))));
}

// ================================================================== SHOP
export function shopScreen(app, focus) {
  const el = h('div.screen.shop');
  let sel = focus || (TOWERS.find((t) => !profile.owned.includes(t.id)) || TOWERS[0]).id;
  const deal = dailyDeal();
  const render = () => {
    clear(el);
    const def = TOWER_MAP[sel];
    app.showcaseTower(sel, def.ups.length);
    const owned = profile.owned.includes(sel);
    const price = priceOf(sel);
    const cards = h('div.shop-grid', TOWERS.filter((t) => t.price > 0 && !t.archived).sort((a, b) => a.price - b.price).map((t) => {
      const o = profile.owned.includes(t.id);
      const isDeal = deal && deal.id === t.id;
      return h('button.scard' + (o ? '.owned' : '') + (sel === t.id ? '.sel' : '') + (isDeal ? '.deal' : ''), { style: { '--cat': CATS[t.cat].color }, onclick: () => { sel = t.id; render(); } },
        isDeal ? h('div.deal-tag', `-${Math.round(deal.off * 100)}% TODAY`) : null,
        h('img', { src: towerIcon(t.id, t.ups.length) }), h('div.sc-name', t.name),
        h('div.sc-cat', h('span', { style: { color: CATS[t.cat].color } }, CATS[t.cat].name), tierOf(t) ? [' · ', h('span', { style: { color: tierOf(t).color } }, tierOf(t).name)] : null),
        o ? h('div.sc-owned', '✔ Owned') : h('div.sc-price', isDeal ? h('s', t.price) : null, ' ', priceOf(t.id) + '◆'));
    }));
    el.append(
      topBar(app, 'Shop', () => app.showMenu()),
      h('div.shop-body',
        h('div.shop-left', h('div.shop-hint', 'Earn Shards ◆ by playing matches, clearing waves, completing daily quests and leveling up.'), cards, archivedSection((id) => { sel = id; render(); }, sel)),
        h('div.shop-stage'),
        h('div.shop-detail',
          h('div.ld-name', def.name, h('span.ld-cat', { style: { background: CATS[def.cat].color } }, CATS[def.cat].name), tierChip(def)),
          h('div.ld-desc', def.desc),
          tierNote(def),
          dpsBlock(def, 0),
          detectRow(def, 0),
          h('div.ld-stats', keyStats(def, 0).map(([k, v]) => h('div.st', h('span', k), h('b', v)))),
          h('div.ld-max', `Max level ${def.ups.length}: ${def.ups[def.ups.length - 1].name}`),
          costLine(def),
          def.ability ? h('div.ld-ability', `⚡ ${def.ability.name}: ${def.ability.desc}`) : null,
          def.archived ? h('div.archived-note', '🗄 Archived: ' + def.archived + ' It is no longer sold.') :
          owned ? h('div.owned-big', '✔ You own this tower') :
            h('button.btn.big.go' + (profile.shards >= price ? '' : '.disabled'), { onclick: () => {
              if (profile.shards < price) return toast('Not enough Shards', 'warn');
              if (buyTower(sel)) { app.audio.play('upgrade'); toast(`${def.name} unlocked!`, 'good'); if (profile.loadout.length < 6) { profile.loadout.push(sel); save(); } render(); }
            } }, `Buy for ${price}◆`)
        )
      )
    );
  };
  render();
  return el;
}

// ================================================================== BESTIARY
export function codexScreen(app) {
  const el = h('div.screen.codex');
  const families = ['easy', 'normal', 'hard', 'cata'];
  let fam = 'easy';
  let sel = 'bloblet';
  const render = () => {
    clear(el);
    const list = Object.values(ENEMIES).filter((e) => e.mode === fam);
    if (!list.find((e) => e.id === sel)) sel = list[0].id;
    const e = ENEMIES[sel];
    app.showcaseEnemy(sel);
    const traits = [];
    if (e.flying) traits.push('Flying');
    if (e.stealth) traits.push('Hidden');
    if (e.armor) traits.push(`Armor ${Math.round(e.armor * 100)}%`);
    if (e.shield) traits.push('Shielded');
    if (e.regen) traits.push('Regenerates');
    if (e.heal) traits.push('Heals allies');
    if (e.shieldAura) traits.push('Shields allies');
    if (e.speedAura) traits.push('Hastes allies');
    if (e.summon) traits.push('Summoner');
    if (e.split) traits.push(`Splits into ${e.split.count}`);
    if (e.charge) traits.push('Charges');
    const abil = (e.abilities || []).map((a) => ({ stomp: 'Shockwave: stuns nearby towers', summon: 'Summons minions', snipe: 'Hurls a projectile that stuns a tower', shieldUp: 'Raises a shield', warcry: 'War cry: speeds up allies', curse: 'Curse: towers fire slower', harden: 'Hardens: takes less damage', meteorRain: 'Meteor rain stuns towers' }[a.type]));
    el.append(
      topBar(app, 'Bestiary', () => app.showMenu()),
      h('div.codex-body',
        h('div.codex-left',
          h('div.fam-tabs', families.map((f) => h('button.fam' + (fam === f ? '.sel' : ''), { style: { '--fc': MODE_THEMES[f].color }, onclick: () => { fam = f; sel = null; render(); } }, MODE_THEMES[f].name, h('small', MODES[f].name)))),
          h('div.codex-list', list.map((x) => h('button.ccard' + (sel === x.id ? '.sel' : '') + (x.boss ? '.boss' : x.mini ? '.mini' : ''), { onclick: () => { sel = x.id; render(); } }, h('img', { src: enemyIcon(x.id) }), h('div', x.name))))
        ),
        h('div.codex-stage'),
        h('div.codex-detail',
          h('div.ld-name', e.name),
          h('div.cd-tag', { style: { color: MODE_THEMES[e.mode].color } }, `${MODE_THEMES[e.mode].name}` + (e.boss ? ' · FINAL BOSS' : e.mini ? ' · MINIBOSS' : '')),
          h('div.ld-desc', e.desc),
          h('div.ld-stats', [['Health', fmt(e.hp) + (e.boss || e.mini ? '' : ' (base)')], ['Speed', e.speed], ['Core damage', e.dmg >= 999 ? 'ALL' : e.dmg], ['Reward', '$' + e.reward], e.shield ? ['Shield', fmt(e.shield)] : null, !e.boss && !e.mini && e.wave < 99 ? ['First wave', e.wave] : null].filter(Boolean).map(([k, v]) => h('div.st', h('span', k), h('b', v)))),
          traits.length ? h('div.traits', traits.map((t) => h('span.trait', t))) : null,
          abil.length ? h('div.abilities', h('b', 'Attacks'), abil.map((a) => h('div', '⚔ ' + a)), (e.abilities || []).some((a) => ['stomp', 'snipe', 'meteorRain', 'curse'].includes(a.type)) ? h('div.ab-note', 'Tower attacks strike at 75%, 50% and 25% health.') : null) : null,
          e.phase2 ? h('div.abilities', h('b', 'Phase 2'), h('div', 'Becomes enraged below 50% health with new attacks.')) : null
        )
      )
    );
  };
  render();
  return el;
}

// ================================================================== SETTINGS
export function settingsModal(app) {
  const s = profile.settings;
  const row = (label, ctrl, note) => h('div.set-row', h('div.set-label', label, note ? h('small', note) : null), ctrl);
  const slider = (key, min, max, step, fn) => {
    const v = h('span.sv', String(s[key]));
    const r = h('input', { type: 'range', min, max, step, value: s[key] });
    r.addEventListener('input', () => { s[key] = +r.value; v.textContent = r.value; save(); fn && fn(); });
    return h('div.slider', r, v);
  };
  const toggle = (key, fn) => {
    const b = h('button.toggle' + (s[key] ? '.on' : ''), { onclick: () => { s[key] = !s[key]; b.classList.toggle('on', s[key]); save(); fn && fn(); } }, h('i'));
    return b;
  };
  const choice = (key, opts, fn) => h('div.choice', opts.map(([v, label]) => {
    const b = h('button' + (s[key] === v ? '.on' : ''), { onclick: () => { s[key] = v; save(); [...b.parentElement.children].forEach((c) => c.classList.remove('on')); b.classList.add('on'); fn && fn(); } }, label);
    return b;
  }));
  const gpu = h('div.gpu-info', 'Detecting graphics device…');
  app.gpuInfo().then((g) => (gpu.textContent = g));
  const body = h('div.settings',
    h('div.set-group', h('div.set-title', 'Profile'),
      row('Username', h('button.btn.small', { onclick: () => app.askUsername(false) }, (profile.username || 'Player') + '  ✎'))),
    h('div.set-group', h('div.set-title', 'Audio'),
      row('Master volume', slider('master', 0, 1, 0.05, () => app.audio.applyVolumes())),
      row('Effects', slider('sfx', 0, 1, 0.05, () => app.audio.applyVolumes())),
      row('Music', slider('music', 0, 1, 0.05, () => app.audio.applyVolumes()))),
    h('div.set-group', h('div.set-title', 'Graphics'),
      row('Color style', choice('colorStyle', [[0, 'Vibrant'], [1, 'Calm'], [2, 'Muted']], () => app.applyGraphics()), 'Vibrant is the original look; Calm softens contrast; Muted lowers colour'),
      row('Pixelation', choice('pixel', [[2, 'Soft'], [3, 'Chunky'], [5, 'Max']], () => app.applyGraphics()), 'Size of the stylised pixels'),
      row('Shadows', choice('shadows', [[0, 'Off'], [1, 'Low'], [2, 'High'], [3, 'Ultra']], () => app.applyGraphics())),
      row('Grass density', choice('grass', [[0.4, 'Low'], [1, 'High'], [1.6, 'Lush']]), 'Applies to the next map'),
      row('Effects quality', choice('quality', [[0.5, 'Low'], [1, 'High']], () => app.applyGraphics())),
      row('Bloom glow', toggle('bloom', () => app.applyGraphics())),
      row('Damage numbers', toggle('numbers', () => app.applyGraphics())),
      row('Show FPS', toggle('fps')),
      app.native ? row('Fullscreen', toggle('fullscreen', () => app.setFullscreen(s.fullscreen)), 'F11 also toggles') : null,
      row('Graphics device', gpu)),
    app.native ? h('div.set-group', h('div.set-title', 'Updates'),
      row('Game version', h('button.btn.small', { onclick: (e) => { e.currentTarget.textContent = 'Checking…'; app.checkForUpdates(true).then(() => (e.target.textContent = 'Check for updates')); } }, 'Check for updates'), 'v' + VERSION + ' · new builds come from GitHub releases')) : null,
    h('div.set-group', h('div.set-title', 'Controls'),
      row('Camera sensitivity', slider('camSens', 0.3, 2.5, 0.1, () => (app.rig.sens = s.camSens))),
      row('Edge panning', toggle('edgePan', () => (app.rig.edgePan = s.edgePan)), 'Move the camera when the mouse touches the screen edge'),
      row('Controls', h('button.btn.small.ghost', { onclick: () => app.showControls() }, 'View controls')))
  );
  return modal({ title: 'Settings', body, buttons: [{ text: 'Done', kind: 'go' }], wide: true });
}

export function controlsModal() {
  const rows = [
    ['1 – 6', 'Pick a tower from your hotbar'], ['Left click', 'Place tower / select tower'], ['Shift + click', 'Keep placing the same tower'],
    ['Right click / Esc', 'Cancel placement'], ['Right drag', 'Pan camera (top view) / look (free camera)'], ['W A S D / arrows', 'Move camera'],
    ['Q / E', 'Rotate top camera (free cam: down / up)'], ['Mouse wheel', 'Zoom (free cam: fly speed)'], ['C', 'Toggle top view / free camera'],
    ['U', 'Upgrade selected tower'], ['X', 'Sell selected tower (press twice)'], ['T', 'Cycle targeting'], ['F', 'Use tower ability'],
    ['Space', 'Start / skip wave'], ['Enter', 'Chat'], ['V', 'Quick chat wheel'], ['G', 'Ping the spot under your cursor'], ['Esc', 'Pause menu'], ['F11', 'Fullscreen'],
  ];
  return modal({ title: 'Controls', body: h('div.controls', rows.map(([k, v]) => h('div.ctrl', h('kbd', k), h('span', v)))), buttons: [{ text: 'Got it', kind: 'go' }] });
}

export function changelogModal() {
  const body = h('div.changelog', CHANGELOG.map((c) => h('div.cl-entry',
    h('div.cl-head', h('span.cl-ver', 'v' + c.version), h('span.cl-title', c.title), h('span.cl-date', c.date)),
    h('ul', c.notes.map((n) => h('li', h('span.cl-tag.' + n.tag.toLowerCase(), n.tag), n.text)))
  )));
  return modal({ title: 'Changelog', body, buttons: [{ text: 'Close', kind: 'go' }], wide: true });
}

export function usernameModal(app, first, done) {
  const input = h('input.text.big', { maxlength: 16, value: profile.username || '', placeholder: 'Your name' });
  const err = h('div.err');
  const submit = () => {
    const v = input.value.trim().replace(/\s+/g, ' ');
    if (v.length < 3) { err.textContent = 'Use at least 3 characters.'; return false; }
    if (!/^[\w \-.!?]+$/.test(v)) { err.textContent = 'Letters, numbers, spaces and - _ . ! ? only.'; return false; }
    profile.username = v;
    save();
    if (done) done();
    return true;
  };
  input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' && submit()) m.close(); });
  const m = modal({
    title: first ? 'Welcome to The Shape Road!' : 'Change username',
    body: h('div.username', first ? h('p', 'Choose a username. Other players will see it in LAN games and chat.') : null, input, err),
    buttons: [first ? null : { text: 'Cancel' }, { text: 'Confirm', kind: 'go', onClick: submit }].filter(Boolean),
    onClose: first ? false : undefined,
  });
  setTimeout(() => input.focus(), 50);
  return m;
}

// ================================================================== RESULTS
export function resultsScreen(app, r) {
  const won = r.result === 'won';
  const el = h('div.screen.results' + (won ? '.won' : '.lost'),
    h('div.res-card',
      h('div.res-title', won ? 'VICTORY!' : r.mode.waves === Infinity ? 'RUN OVER' : 'DEFEAT'),
      h('div.res-sub', `${r.mode.name} · ${r.map.name} · reached wave ${r.wave}`),
      h('div.res-grid',
        h('div.res-stat', h('b', fmt(r.stats.kills)), h('span', 'Enemies defeated')),
        h('div.res-stat', h('b', r.stats.bossKills + r.stats.miniKills), h('span', 'Bosses slain')),
        h('div.res-stat', h('b', fmt(r.myDamage)), h('span', 'Your damage')),
        h('div.res-stat', h('b', r.myPlaced), h('span', 'Towers placed'))
      ),
      r.players.length > 1 ? h('div.res-players', r.players.map((p) => h('div.rp', h('i', { style: { background: hex(p.color) } }), p.name, h('b', fmt(r.stats.dmg[p.id] || 0) + ' dmg')))) : null,
      h('div.res-rewards',
        h('div.rr', shardIcon(), h('b', '+' + fmt(r.rewards.shards)), h('span', 'Shards')),
        h('div.rr', '⭐', h('b', '+' + fmt(r.rewards.xp)), h('span', 'XP')),
        r.rewards.first ? h('div.rr.first', '🏅', h('b', 'First clear!'), h('span', `+${r.rewards.firstBonus}◆ included`)) : null,
        r.rewards.leveled ? h('div.rr.first', '🎉', h('b', `Level ${r.rewards.level}!`), h('span', `+${r.rewards.levelBonus}◆ bonus`)) : null
      ),
      h('div.res-buttons',
        r.coop ? h('button.btn.go.big', { onclick: () => app.returnToLobby() }, r.isHost ? 'Back to Lobby' : 'Back to Lobby') : h('button.btn.go.big', { onclick: () => app.startSolo(app.playSel) }, 'Play Again'),
        h('button.btn.big', { onclick: () => app.quitMatch(true) }, 'Main Menu')
      )
    )
  );
  return el;
}

export function pauseMenu(app) {
  const solo = !app.coop;
  return modal({
    title: solo ? 'Paused' : 'Menu',
    body: h('div.pause', solo ? null : h('p', 'The match keeps running while this menu is open.')),
    buttons: [
      { text: 'Settings', onClick: () => { app.showSettings(); } },
      { text: 'Controls', onClick: () => { app.showControls(); } },
      { text: 'Quit Match', kind: 'warn', onClick: () => { confirmBox('Quit match?', app.coop ? (app.isHost ? 'This ends the match for everyone.' : 'You will leave the match.') : 'You will get rewards for the waves you cleared.', 'Quit', () => app.quitMatch(false)); } },
      { text: 'Resume', kind: 'go' },
    ],
    onClose: () => app.resume(),
  });
}

// ================================================================== UPDATES (v1.2)
// Offers a newer GitHub release, downloads it with a progress bar, then restarts into it.
export function updateModal(app, info) {
  const mb = info.size ? ` · ${(info.size / 1048576).toFixed(0)} MB download` : '';
  const lines = String(info.notes || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-*]\s+/, '').replace(/\*\*/g, '').trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('!['))
    .slice(0, 9);
  const body = h('div.update-body',
    h('p', h('b', info.name || 'v' + info.latest), ` is ready. You have v${info.current}${mb}.`),
    lines.length ? h('ul.update-notes', lines.map((l) => h('li', l))) : null,
    h('p.update-small', 'The game will close, swap in the new build and reopen by itself. Your profile, towers and progress are kept.'));
  modal({
    title: '✨ Update available',
    body,
    buttons: [
      { text: 'Later' },
      { text: 'Update now', kind: 'go', onClick: () => { updateProgress(app); } },
    ],
  });
}

function updateProgress(app) {
  const bar = h('i');
  const txt = h('div.update-txt', 'Starting download…');
  const box = h('div.update-body', h('div.update-bar', bar), txt);
  const md = modal({ title: 'Updating The Shape Road', body: box, buttons: [], onClose: false });
  const U = window.shapeNative.update;
  U.onProgress((p) => {
    if (p.stage === 'download') {
      const k = p.total ? p.got / p.total : 0;
      bar.style.width = (k * 100).toFixed(1) + '%';
      txt.textContent = `Downloading… ${(p.got / 1048576).toFixed(1)}${p.total ? ' / ' + (p.total / 1048576).toFixed(1) : ''} MB`;
    } else if (p.stage === 'extract') {
      bar.style.width = '100%';
      txt.textContent = 'Unpacking the new build…';
    } else if (p.stage === 'ready') txt.textContent = 'Ready! Restarting into the new version…';
  });
  U.download().then(async (r) => {
    if (!r || !r.ok) {
      md.close();
      toast('Update failed: ' + ((r && r.reason) || 'unknown error'), 'bad', 4000);
      return;
    }
    await new Promise((res) => setTimeout(res, 600));
    const i = await U.install();
    if (!i || !i.ok) {
      md.close();
      toast('Could not install: ' + ((i && i.reason) || 'unknown error'), 'bad', 4500);
    }
  });
}
