// In-match HUD: wave/lives/cash bar, boss bar, tower hotbar, tower inspector, banners, feed, cursors.
import { h, clear, fmt, hex, tooltip } from './dom.js';
import { TOWER_MAP, CATS, TIERS, upgradeChanges, keyStats, towerStats, fmtStat, statLabel, towerDps, dpsNote, towerDetection, detectionGains, detectionUnlocks } from '../data/towers.js';
import { ENEMIES } from '../data/enemies.js';
import { DEBUFFS, MODES } from '../data/modes.js';
import { towerIcon } from './icons.js';
import { TARGET_MODES, TARGET_LABEL } from '../game/tower.js';
import { ChatPanel, QuickWheel } from './chat.js';

// Detection chips: what a tower can target now, plus what later levels unlock.
export function detectRow(def, level, buffDetect) {
  const d = towerDetection(def, level, buffDetect);
  if (!d.attacks) {
    const extra = [d.grants ? 'Grants Hidden detection' : null, 'Does not attack'].filter(Boolean);
    return h('div.detect-row', h('span.dl', 'Detection'), extra.map((x) => h('i.chip.info', x)));
  }
  const chip = (label, on, note) => h('i.chip' + (on ? '.on' : '.off'), (on ? '✓ ' : '✕ ') + label, note ? h('small', note) : null);
  const unl = detectionUnlocks(def, level);
  const later = (lbl) => unl.find((u) => u.label === lbl);
  return h('div.detect-row',
    h('span.dl', 'Detection'),
    chip('Ground', d.ground),
    chip('Flying', d.air, !d.air && later('Flying') ? ` Lv${later('Flying').level}` : ''),
    chip('Hidden', d.hidden, d.hidden && !d.hiddenOwn ? ' (buff)' : !d.hidden && later('Hidden') ? ` Lv${later('Hidden').level}` : ''),
    d.reveals ? h('i.chip.info', 'Reveals') : null,
    d.grants ? h('i.chip.info', 'Grants Hidden') : null);
}

export class HUD {
  constructor(app) {
    this.app = app;
    this.el = h('div.hud');
    this.t = 0;
    this._build();
  }

  _build() {
    const a = this.app;
    const m = a.match;
    // top bar
    this.waveNum = h('div.wave-num');
    this.waveSub = h('div.wave-sub');
    this.skipBtn = h('button.btn.small.skip', { onclick: () => a.act({ a: 'skip' }) }, 'Skip ⏩');
    this.speedBtns = [1, 2, 3].map((v) => h('button.btn.tiny.speed', { onclick: () => a.act({ a: 'speed', v }) }, v + 'x'));
    this.autoBtn = h('button.btn.tiny.auto', { title: 'Automatically start the next wave as soon as the current one has spawned', onclick: () => a.toggleAutoSkip() }, 'Auto');
    const waveBox = h('div.wave-box', h('div.mode-chip', { style: { background: m.mode.color } }, m.mode.name), this.waveNum, this.waveSub, h('div.wave-ctrl', this.skipBtn, ...(a.isHost ? this.speedBtns : []), a.isHost ? this.autoBtn : null));
    this.livesNum = h('span.big');
    this.livesBar = h('i');
    this.cashNum = h('span.big');
    this.towerNum = h('span.big');
    const stats = h('div.stat-box', h('div.stat.lives', h('span.ico', '♥'), this.livesNum, h('div.minibar', this.livesBar)), h('div.stat.cash', h('span.ico', '$'), this.cashNum),
      h('div.stat.towers', { title: 'Towers you have on the field / your tower cap' }, h('span.ico', '♜'), this.towerNum));
    this.camBtn = h('button.btn.tiny', { title: 'Toggle free camera (C)', onclick: () => a.toggleCamera() }, '🎥 Top');
    const menuBtn = h('button.btn.tiny', { title: 'Menu (Esc)', onclick: () => a.pause() }, '☰');
    const helpBtn = h('button.btn.tiny', { title: 'Controls', onclick: () => a.showControls() }, '?');
    this.top = h('div.hud-top', h('div.hud-left', h('div.map-chip', m.map.name), (this.players = h('div.player-list'))), waveBox, h('div.hud-right', stats, h('div.hud-btns', this.camBtn, helpBtn, menuBtn)));
    // boss bar
    this.bossName = h('div.boss-name');
    this.bossHp = h('i.hp');
    this.bossSh = h('i.sh');
    this.bossTxt = h('span.boss-txt');
    this.boss = h('div.boss-bar', this.bossName, h('div.boss-track', this.bossHp, this.bossSh, this.bossTxt));
    this.debuffs = h('div.debuffs');
    // hotbar
    this.slots = [];
    const lo = a.myLoadout();
    this.hotbar = h('div.hotbar', lo.map((id, i) => {
      const def = TOWER_MAP[id];
      const cost = h('div.slot-cost');
      const lim = def.limit ? h('div.slot-lim') : null;
      const slot = h('button.slot', { style: { '--cat': CATS[def.cat].color }, onclick: () => a.beginPlace(id) },
        h('img', { src: towerIcon(id, 0), draggable: false }), h('div.slot-key', String(i + 1)), lim, cost);
      tooltip(slot, () => this._towerTip(def));
      this.slots.push({ id, el: slot, cost, lim });
      return slot;
    }));
    // inspector
    this.insp = h('div.inspector');
    // banners / feed / cursors
    this.banner = h('div.banner');
    this.feed = h('div.feed');
    this.hint = h('div.place-hint');
    this.cursors = h('div.cursors');
    this.chat = new ChatPanel({ inMatch: true, onSend: (t) => a.sendChat(t), onQuick: (q) => a.sendChat('', q) });
    this.wheel = new QuickWheel((q) => a.sendChat('', q));
    this.fps = h('div.fps');
    this.el.append(this.cursors, this.top, this.boss, this.debuffs, this.banner, this.feed, this.insp, this.hotbar, this.hint, this.chat.el, this.wheel.el, this.fps);
  }

  _towerTip(def, level = 0) {
    const s = keyStats(def, level).slice(0, 6);
    const cost = this.app.match ? this.app.match.costOf(def.id) : def.cost;
    return h('div.tt',
      h('div.tt-title', def.name, h('span.tt-cat', h('span', { style: { color: CATS[def.cat].color } }, CATS[def.cat].name), TIERS[def.tier] ? [' · ', h('span', { style: { color: TIERS[def.tier].color } }, TIERS[def.tier].name)] : null)),
      h('div.tt-desc', def.desc),
      h('div.tt-stats', s.map(([k, v]) => h('div', h('b', k), ' ', v))),
      h('div.tt-cost', '$' + fmt(cost) + (def.limit ? `  ·  max ${def.limit} per player` : '') + (def.base.air ? '  ·  hits flying' : def.kind.match(/income|buff|interest|heal|bounty/) ? '' : '  ·  ground only'))
    );
  }

  showInspector(t) {
    this.inspT = t;
    this._inspKey = '';
    this._renderInsp();
  }

  _renderInsp() {
    const t = this.inspT;
    const a = this.app;
    const m = a.match;
    clear(this.insp);
    if (!t || !m.towerById.get(t.id)) {
      this.insp.classList.remove('show');
      this.inspT = null;
      return;
    }
    this.insp.classList.add('show');
    const def = t.def;
    const mine = t.owner === a.localId;
    const owner = m.player(t.owner);
    const max = t.maxLevel;
    const pips = h('div.pips', Array.from({ length: max }, (_, i) => h('i' + (i < t.level ? '.on' : ''))));
    const stats = keyStats(def, t.level).slice(0, 8);
    const buffs = [];
    if (t.buff.rate > 1) buffs.push(`+${Math.round((t.buff.rate - 1) * 100)}% rate`);
    if (t.buff.dmg > 1) buffs.push(`+${Math.round((t.buff.dmg - 1) * 100)}% dmg`);
    if (t.buff.range > 1) buffs.push(`+${Math.round((t.buff.range - 1) * 100)}% range`);
    if (t.buff.detect && !t.st.detect) buffs.push('detection');
    if (t.buff.discount) buffs.push(`-${Math.round(t.buff.discount * 100)}% upgrades`);
    const dBuff = { dmg: t.buff.dmg, rate: t.buff.rate * (m.rateMul || 1) };
    const dpsNow = towerDps(def, t.level, dBuff);
    const fmtDps = (v) => (v >= 100 ? fmt(v) : v.toFixed(1));
    let upBox;
    if (t.level < max) {
      const up = def.ups[t.level];
      const cost = m.upgradeCost(t);
      const can = mine && (m.cash[a.localId] ?? 0) >= cost;
      upBox = h('div.upgrade',
        h('div.up-head', h('span', 'Next: ' + up.name), h('span.up-lv', `Lv ${t.level + 1}`)),
        dpsNow !== null ? (() => {
          const next = towerDps(def, t.level + 1, dBuff);
          const pct = dpsNow > 0 ? Math.round((next / dpsNow - 1) * 100) : 0;
          return h('div.up-dps', { title: dpsNote(def, t.level + 1) || 'Damage per second to one enemy' }, h('span', 'DPS'), h('b', fmtDps(dpsNow)), h('i', '→'), h('b.next', fmtDps(next)), pct ? h('em' + (pct < 0 ? '.neg' : ''), (pct > 0 ? '+' : '') + pct + '%') : null);
        })() : null,
        (() => {
          const gains = detectionGains(def, t.level);
          return gains.length ? h('div.up-detect', h('span', '👁 New detection'), gains.map((g) => h('b', g))) : null;
        })(),
        h('ul.up-changes', upgradeChanges(def, t.level).map((c) => h('li', c))),
        h('button.btn.go' + (can ? '' : '.disabled'), { onclick: () => mine && a.act({ a: 'upgrade', id: t.id }) }, `Upgrade  $${fmt(cost)}`, h('small', '  [U]'))
      );
    } else upBox = h('div.upgrade.maxed', h('div.up-head', '★ Max level reached ★'));
    const abil = def.ability && t.level >= def.ability.minLevel
      ? h('button.btn.ability' + (t.abilityCd > 0 || !mine ? '.disabled' : ''), { onclick: () => mine && a.act({ a: 'ability', id: t.id }) }, `${def.ability.name}` + (t.abilityCd > 0 ? `  (${Math.ceil(t.abilityCd)}s)` : '  [F]'))
      : def.ability ? h('div.ability-locked', `${def.ability.name} unlocks at Lv ${def.ability.minLevel}`) : null;
    const hasTarget = !['income', 'buff', 'interest', 'heal', 'bounty', 'frost', 'slam', 'trap', 'wall'].includes(def.kind);
    const sell = this._sellArm === t.id
      ? h('button.btn.warn.small', { onclick: () => { a.act({ a: 'sell', id: t.id }); this._sellArm = null; } }, `Confirm sell $${fmt(t.sellValue())}`)
      : h('button.btn.small.ghost', { onclick: () => { this._sellArm = t.id; this._renderInsp(); } }, `Sell $${fmt(t.sellValue())}`, h('small', ' [X]'));
    this.insp.append(
      h('div.insp-head',
        h('img', { src: towerIcon(def.id, 0) }),
        h('div', h('div.insp-name', def.name), h('div.insp-owner', { style: { color: hex(owner ? owner.color : 0xffffff) } }, owner ? owner.name : ''), pips),
        h('button.x', { onclick: () => a.select(null) }, '✕')
      ),
      dpsNow !== null ? h('div.insp-dps', h('span', 'DPS'), h('b', fmtDps(dpsNow)), (t.buff.dmg > 1 || t.buff.rate > 1) ? h('small', 'incl. buffs') : null) : null,
      detectRow(def, t.level, !!t.buff.detect),
      h('div.insp-stats', stats.map(([k, v]) => h('div.st', h('span', k), h('b', v)))),
      buffs.length ? h('div.insp-buffs', '✦ ' + buffs.join(' · ')) : null,
      h('div.insp-meta', `Kills ${t.kills} · Damage ${fmt(t.damageDealt)}`),
      upBox,
      abil,
      h('div.insp-row',
        hasTarget ? h('button.btn.small.ghost' + (mine ? '' : '.disabled'), { onclick: () => mine && a.act({ a: 'target', id: t.id, mode: TARGET_MODES[(TARGET_MODES.indexOf(t.targetMode) + 1) % TARGET_MODES.length] }) }, '🎯 ' + TARGET_LABEL[t.targetMode], h('small', ' [T]')) : null,
        mine ? sell : null
      )
    );
  }

  // called when state might have changed
  refreshInspector() {
    if (this.inspT) this._renderInsp();
  }

  bannerShow(text, sub, color = '#fff', big = true) {
    clear(this.banner);
    this.banner.append(h('div.b-text', { style: { color } }, text), sub ? h('div.b-sub', sub) : null);
    this.banner.className = 'banner show' + (big ? ' big' : ' small');
    clearTimeout(this._bt);
    this._bt = setTimeout(() => (this.banner.className = 'banner'), big ? 2600 : 1800);
  }

  feedAdd(text, color = '#fff') {
    const l = h('div.feed-line', { style: { borderColor: color } }, text);
    this.feed.appendChild(l);
    setTimeout(() => l.classList.add('fade'), 4500);
    setTimeout(() => l.remove(), 5200);
    while (this.feed.children.length > 6) this.feed.firstChild.remove();
  }

  setHint(text) {
    this.hint.textContent = text || '';
    this.hint.classList.toggle('show', !!text);
  }

  update(dt) {
    this.t += dt;
    this.chat.tick();
    if (this.t < 0.1) return;
    this.t = 0;
    const a = this.app, m = a.match;
    if (!m) return;
    const mode = m.mode;
    this.waveNum.textContent = mode.waves === Infinity ? `WAVE ${Math.max(1, m.wave)}` : `WAVE ${Math.max(1, m.wave)} / ${mode.waves}`;
    let sub = '';
    const queued = m.isHost ? m.spawnQueue.length : m.queueLeft || 0;
    if (m.state === 'pre') sub = `First wave in ${Math.ceil(m.timer)}s`;
    else if (m.state === 'break') sub = `Next wave in ${Math.ceil(m.timer)}s`;
    else if (m.state === 'wave') sub = queued ? 'Enemies incoming…' : `${m.enemies.length} enemies left`;
    else if (m.state === 'won') sub = 'Victory!';
    else if (m.state === 'lost') sub = 'Defeat';
    this.waveSub.textContent = sub;
    const canSkip = m.state === 'pre' || m.state === 'break' || (m.state === 'wave' && !queued && m.wave < mode.waves && !(m.waveInfo && m.waveInfo.kind === 'boss'));
    this.skipBtn.classList.toggle('disabled', !canSkip);
    const votes = m.skipVotes ? m.skipVotes.size : 0;
    this.skipBtn.textContent = m.state === 'pre' ? 'Start ▶' : m.players.length > 1 && m.state === 'wave' ? `Skip ⏩ ${votes}/${Math.ceil(m.players.length / 2 + 0.01)}` : 'Skip ⏩';
    this.speedBtns.forEach((b, i) => b.classList.toggle('on', m.speed === i + 1));
    this.autoBtn.classList.toggle('on', !!m.autoSkip);
    const lives = Math.ceil(m.lives);
    this.livesNum.textContent = lives;
    this.livesBar.style.width = (100 * m.lives) / m.maxLives + '%';
    this.livesBar.parentElement.parentElement.classList.toggle('danger', m.lives / m.maxLives < 0.3);
    const cash = m.cash[a.localId] ?? 0;
    this.cashNum.textContent = fmt(cash);
    const mine = m.towersOf(a.localId);
    this.towerNum.textContent = `${mine}/${m.towerCap}`;
    this.towerNum.parentElement.classList.toggle('full', mine >= m.towerCap);
    for (const s of this.slots) {
      const cost = m.costOf(s.id);
      s.cost.textContent = '$' + fmt(cost);
      s.el.classList.toggle('poor', cash < cost);
      if (s.lim) {
        const n = m.towersOf(a.localId, s.id), L = TOWER_MAP[s.id].limit;
        s.lim.textContent = `${n}/${L}`;
        s.el.classList.toggle('maxed', n >= L);
      }
      s.el.classList.toggle('active', a.placing === s.id);
      s.el.classList.toggle('blocked', m.noSupport && TOWER_MAP[s.id].cat === 'support');
    }
    // players
    if (m.players.length > 1) {
      clear(this.players);
      for (const p of m.players) this.players.append(h('div.pl', h('i', { style: { background: hex(p.color) } }), h('span', p.name), h('b', '$' + fmt(m.cash[p.id] ?? 0))));
    }
    // boss
    const b = m.boss && m.boss.alive ? m.boss : null;
    if (b) {
      this.boss.classList.add('show');
      this.boss.classList.toggle('mini', !b.boss);
      this.bossName.textContent = (b.boss ? '👑 ' : '⚔ ') + b.def.name + (b.phase === 2 ? '  — ENRAGED' : '');
      this.bossHp.style.width = (100 * b.hp) / b.maxHp + '%';
      this.bossSh.style.width = b.maxShield ? (100 * b.shield) / b.maxShield + '%' : '0%';
      this.bossTxt.textContent = `${fmt(Math.max(0, b.hp))} / ${fmt(b.maxHp)}`;
    } else this.boss.classList.remove('show');
    // debuffs
    const dk = m.debuffs.join(',');
    if (dk !== this._dk) {
      this._dk = dk;
      clear(this.debuffs);
      for (const id of m.debuffs) {
        const d = DEBUFFS.find((x) => x.id === id);
        const el = h('div.debuff', h('span', d.icon), d.name);
        tooltip(el, () => d.desc);
        this.debuffs.append(el);
      }
    }
    // inspector live values
    if (this.inspT) {
      const t = this.inspT;
      const key = [t.level, t.targetMode, Math.ceil(t.abilityCd), Math.floor(cash / 10), t.kills, Math.floor(t.damageDealt / 100), this._sellArm, t.buff.rate, t.buff.dmg, t.buff.detect].join('|');
      if (key !== this._inspKey) {
        this._inspKey = key;
        this._renderInsp();
      }
    }
    if (a.settings.fps) this.fps.textContent = `${Math.round(a.fpsAvg)} FPS · ${m.enemies.length} enemies · ${m.towers.length} towers`;
    else this.fps.textContent = '';
    this.camBtn.textContent = a.rig.mode === 'top' ? '🎥 Top' : '🎥 Free';
  }

  dispose() {
    this.el.remove();
  }
}
