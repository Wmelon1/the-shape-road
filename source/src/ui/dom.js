// Tiny DOM helpers used by every screen.

// Let append() skip null/false children (used heavily for optional UI pieces).
if (typeof Element !== 'undefined' && !Element.prototype.__safeAppend) {
  const orig = Element.prototype.append;
  Element.prototype.append = function (...nodes) {
    return orig.apply(this, nodes.filter((n) => n !== null && n !== undefined && n !== false));
  };
  Element.prototype.__safeAppend = true;
}

export function h(tag, attrs, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (attrs !== undefined && attrs !== null && (typeof attrs !== 'object' || attrs instanceof Node || Array.isArray(attrs))) {
    kids.unshift(attrs);
    attrs = null;
  }
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') el.className += (el.className ? ' ' : '') + v;
      else if (k === 'style' && typeof v === 'object') {
        // CSS custom properties (--cat, --rc...) only take through setProperty; Object.assign silently drops them
        for (const [sk, sv] of Object.entries(v)) {
          if (sk.startsWith('--')) { if (sv !== null && sv !== undefined) el.style.setProperty(sk, sv); }
          else el.style[sk] = sv ?? '';
        }
      }
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else el.setAttribute(k, v === true ? '' : v);
    }
  }
  for (const k of kids.flat(Infinity)) {
    if (k === null || k === undefined || k === false) continue;
    el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  }
  return el;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function hex(c) {
  return '#' + (c >>> 0).toString(16).padStart(6, '0');
}

// Shard counts: the easter-egg fortune is shown in full.
export function fmtShards(n) {
  if (n >= 9.9e22) return '99,999,999,999,999,999,999,999';
  return fmt(n);
}

export function fmt(n) {
  n = Math.round(n);
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (Math.abs(n) >= 1e4) return (n / 1e3).toFixed(1) + 'k';
  return n.toLocaleString('en-US');
}

let toastBox = null;
export function toast(text, kind = 'info', ms = 2200) {
  if (!toastBox) {
    toastBox = h('div.toasts');
    document.getElementById('ui').appendChild(toastBox);
  }
  const t = h('div.toast.' + kind, text);
  toastBox.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => {
    t.classList.remove('show');
    setTimeout(() => t.remove(), 300);
  }, ms);
}

export function modal({ title, body, buttons = [], wide = false, onClose, cls = '' }) {
  const root = document.getElementById('ui');
  const close = () => {
    wrap.classList.remove('show');
    setTimeout(() => wrap.remove(), 200);
    if (onClose) onClose();
  };
  const wrap = h('div.modal-wrap', { onclick: (e) => { if (e.target === wrap && onClose !== false) close(); } },
    h('div.modal' + (wide ? '.wide' : '') + (cls ? '.' + cls : ''),
      title ? h('div.modal-title', title) : null,
      h('div.modal-body', body),
      buttons.length ? h('div.modal-buttons', buttons.map((b) => h('button.btn' + (b.kind ? '.' + b.kind : ''), { onclick: () => { const r = b.onClick && b.onClick(); if (r !== false) close(); } }, b.text))) : null
    )
  );
  root.appendChild(wrap);
  requestAnimationFrame(() => wrap.classList.add('show'));
  return { close, el: wrap };
}

export function confirmBox(title, text, yes, onYes) {
  return modal({ title, body: h('p', text), buttons: [{ text: 'Cancel' }, { text: yes, kind: 'warn', onClick: onYes }] });
}

// Simple tooltip that follows the mouse
let tip = null;
export function tooltip(el, fn) {
  el.addEventListener('mouseenter', (e) => {
    if (!tip) {
      tip = h('div.tooltip');
      document.getElementById('ui').appendChild(tip);
    }
    clear(tip);
    const c = fn();
    tip.appendChild(c instanceof Node ? c : document.createTextNode(c));
    tip.style.display = 'block';
  });
  el.addEventListener('mousemove', (e) => {
    if (!tip) return;
    const w = tip.offsetWidth, hh = tip.offsetHeight;
    let x = e.clientX + 16, y = e.clientY + 16;
    if (x + w > window.innerWidth - 8) x = e.clientX - w - 12;
    if (y + hh > window.innerHeight - 8) y = e.clientY - hh - 12;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  });
  el.addEventListener('mouseleave', () => tip && (tip.style.display = 'none'));
}

export function hideTooltip() {
  if (tip) tip.style.display = 'none';
}
