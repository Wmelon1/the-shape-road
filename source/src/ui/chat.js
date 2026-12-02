// Chat + quick-chat panel (lobby and in-match).
import { h, hex, clear } from './dom.js';
import { QUICKCHAT } from '../net/net.js';

export class ChatPanel {
  constructor({ onSend, onQuick, inMatch = false }) {
    this.onSend = onSend;
    this.onQuick = onQuick;
    this.inMatch = inMatch;
    this.log = h('div.chat-log');
    this.input = h('input.chat-input', { maxlength: 160, placeholder: inMatch ? 'Press Enter to chat…' : 'Say something…' });
    this.input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') {
        const v = this.input.value.trim();
        if (v) this.onSend(v);
        this.input.value = '';
        if (this.inMatch) this.input.blur();
      } else if (e.key === 'Escape') this.input.blur();
    });
    this.input.addEventListener('focus', () => this.el.classList.add('focused'));
    this.input.addEventListener('blur', () => this.el.classList.remove('focused'));
    // mousedown keeps the input focused, so the open in-match chat stays clickable while you pick a quick message
    this.quick = h('div.quick-row', QUICKCHAT.map((q, i) => h('button.quick-btn', { title: q.text, onmousedown: (e) => e.preventDefault(), onclick: () => this.onQuick(q.id) }, h('span.qi', q.icon), h('span.qt', q.text))));
    this.el = h('div.chat' + (inMatch ? '.in-match' : ''), this.log, h('div.chat-bottom', this.input), this.quick);
  }

  add(m) {
    const q = m.q ? QUICKCHAT.find((x) => x.id === m.q) : null;
    const line = h(
      'div.chat-line' + (m.id === -1 || m.system ? '.system' : '') + (q ? '.quick' : ''),
      m.id === -1 || m.system ? null : h('span.chat-name', { style: { color: hex(m.color) } }, m.name + ':'),
      ' ',
      q ? h('span.chat-q', q.icon + ' ' + q.text) : h('span.chat-text', m.text)
    );
    line.dataset.t = performance.now();
    this.log.appendChild(line);
    while (this.log.children.length > 80) this.log.firstChild.remove();
    this.log.scrollTop = this.log.scrollHeight;
  }

  system(text) {
    this.add({ id: -1, text });
  }

  focus() {
    this.input.focus();
  }

  // fade old lines when in match and not focused
  tick() {
    if (!this.inMatch) return;
    const now = performance.now();
    const focused = this.el.classList.contains('focused') || this.el.matches(':hover');
    for (const l of this.log.children) {
      const age = now - +l.dataset.t;
      l.style.opacity = focused ? 1 : age > 9000 ? 0 : age > 7000 ? 1 - (age - 7000) / 2000 : 1;
    }
  }
}

export class QuickWheel {
  constructor(onPick) {
    this.onPick = onPick;
    this.el = h('div.quick-wheel', QUICKCHAT.map((q, i) => {
      const a = (i / QUICKCHAT.length) * Math.PI * 2 - Math.PI / 2;
      return h('button.wheel-item', { style: { transform: `translate(${Math.cos(a) * 150}px, ${Math.sin(a) * 150}px)` }, onclick: () => { this.onPick(q.id); this.hide(); } }, h('div.wi', q.icon), h('div.wt', `${i + 1}. ${q.text}`));
    }), h('div.wheel-center', 'Quick Chat', h('small', 'press 1-8')));
    this.open = false;
  }
  show() {
    this.open = true;
    this.el.classList.add('show');
  }
  hide() {
    this.open = false;
    this.el.classList.remove('show');
  }
  toggle() {
    this.open ? this.hide() : this.show();
  }
}
