// Skins (1.5): the capsule machine (gacha) and the collection where skins are equipped.
import { h, clear, toast, fmt } from './dom.js';
import { topBar } from './screens.js';
import { towerIcon } from './icons.js';
import { SKINS, SKIN_MAP, RARITIES, RARITY_ORDER, ROLL_COST, ROLL10_COST, PITY } from '../data/skins.js';
import { TOWERS, TOWER_MAP } from '../data/towers.js';
import { profile, rollSkins, equipSkin, equippedSkin } from '../data/save.js';

const KIT_NAMES = { regal: 'a royal crown and banners', arcane: 'orbiting runestones and a halo', tech: 'a radar dish, a light ring and a drone', nature: 'a flower crown, leaves and fireflies', infernal: 'horns, spikes and ember orbs', frost: 'an ice crown and a drifting snowflake', celestial: 'a moon, stars and a halo', steam: 'smokestacks and a turning gear' };
const SHAPE_NAMES = { regal: 'diamond-cut', arcane: 'crystal-faceted', tech: 'blocky robot', nature: 'pebble', infernal: 'spiked', frost: 'ice-cut', celestial: 'star-faceted', steam: 'canister' };
const STYLE_NAMES = { neon: 'Neon', porcelain: 'Porcelain', crystal: 'Crystal', obsidian: 'Obsidian', clockwork: 'Clockwork', gilded: 'Gilded', jade: 'Jade', void: 'Void', candy: 'Candy' };

export function skinBlurb(s) {
  if (s.desc) return s.desc;
  const an = (w) => (/^[aeiou]/.test(w) ? 'An ' : 'A ') + w;
  if (s.rarity === 'common') return `${an(s.palette)} paint job.`;
  if (s.rarity === 'rare') return `${an(s.palette)} recolor, ${SHAPE_NAMES[s.kit] || 'reshaped'} parts and ${KIT_NAMES[s.kit] || 'extra parts'}.`;
  if (s.rarity === 'ultimate') return `A bigger, over-the-top ${STYLE_NAMES[s.style] || s.style} remake loaded with extra detail.`;
  return '';
}

const maxLevel = (tower) => TOWER_MAP[tower].ups.length;
const owned = (id) => profile.skins.owned.includes(id);

export function skinsScreen(app, focus) {
  const el = h('div.screen.shop.skins');
  let tab = focus ? 'collection' : 'roll';
  let sel = focus || null;
  let last = [];
  let flash = null;

  const card = (s, o = {}) => {
    const R = RARITIES[s.rarity];
    const have = owned(s.id);
    return h('button.skcard' + (sel === s.id ? '.sel' : '') + (have ? '' : '.locked') + (o.reveal ? '.reveal' : ''), {
      style: { '--rc': R.color, animationDelay: o.delay ? o.delay + 's' : null },
      onclick: () => { sel = s.id; render(); },
      title: `${s.name} (${R.name})`,
    },
      h('img', { src: towerIcon(s.tower, maxLevel(s.tower), s.id) }),
      h('div.sk-name', s.name),
      h('div.sk-rar', R.name),
      o.tag ? h('div.sk-tag' + (o.tagNew ? '.new' : ''), o.tag) : null);
  };

  const doRoll = (n) => {
    const res = rollSkins(n);
    if (!res) return toast('Not enough Shards', 'warn');
    last = res;
    const best = res.reduce((a, r) => (RARITY_ORDER.indexOf(r.skin.rarity) > RARITY_ORDER.indexOf(a.skin.rarity) ? r : a));
    sel = best.skin.id;
    flash = best.skin.rarity;
    app.audio.play(best.skin.rarity === 'catastrophic' ? 'win' : best.skin.rarity === 'ultimate' ? 'upgrade' : 'coin');
    if (best.skin.rarity === 'catastrophic') toast(`✦ CATASTROPHIC! ${best.skin.name} ✦`, 'good', 3600);
    render();
  };

  const rollTab = () => {
    const S = profile.skins;
    const tot = RARITY_ORDER.reduce((a, r) => a + RARITIES[r].weight, 0);
    return h('div.gacha',
      h('div.gacha-machine',
        h('div.gm-title', 'Skin Capsules'),
        h('div.gm-sub', 'Every capsule holds a skin for one of your towers. Skins only change looks, never stats.'),
        h('div.gm-odds', RARITY_ORDER.map((r) => h('div.gm-odd', { style: { '--rc': RARITIES[r].color } }, h('i'), h('b', RARITIES[r].name), h('span', `${Math.round((RARITIES[r].weight / tot) * 100)}%`), h('em', `dupe: +${RARITIES[r].refund}◆`)))),
        h('div.gm-pity', `Catastrophic guaranteed within ${PITY - S.pity} roll${PITY - S.pity === 1 ? '' : 's'}`),
        h('div.gm-btns',
          h('button.btn.big.go' + (profile.shards >= ROLL_COST ? '' : '.disabled'), { onclick: () => doRoll(1) }, `Roll ×1 · ${ROLL_COST}◆`),
          h('button.btn.big.go' + (profile.shards >= ROLL10_COST ? '' : '.disabled'), { onclick: () => doRoll(10) }, `Roll ×10 · ${fmt(ROLL10_COST)}◆`))),
      last.length
        ? h('div.roll-results', last.map((r, i) => card(r.skin, { reveal: true, delay: i * 0.12, tag: r.dup ? `+${r.refund}◆` : 'NEW', tagNew: !r.dup })))
        : h('div.roll-empty', `${S.owned.length} of ${SKINS.length} skins collected. Roll to start your collection!`)
    );
  };

  const collectionTab = () => {
    const list = TOWERS.filter((t) => !t.archived);
    return h('div.sk-collection', list.map((t) => {
      const skins = SKINS.filter((s) => s.tower === t.id);
      const have = skins.filter((s) => owned(s.id)).length;
      return h('div.sk-row',
        h('div.sk-row-name', t.name, h('small', `${have}/${skins.length}`), equippedSkin(t.id) ? h('em', '✦ ' + SKIN_MAP[equippedSkin(t.id)].name) : null),
        h('div.sk-row-cards', skins.map((s) => card(s))));
    }));
  };

  const detail = () => {
    const s = SKIN_MAP[sel] || SKINS[0];
    const R = RARITIES[s.rarity];
    const have = owned(s.id);
    const eq = equippedSkin(s.tower) === s.id;
    const towerOwned = profile.owned.includes(s.tower);
    app.showcaseTower(s.tower, maxLevel(s.tower), s.id);
    return h('div.shop-detail',
      h('div.ld-name', s.name, h('span.ld-cat', { style: { background: R.color } }, R.name)),
      h('div.sk-for', `Skin for ${TOWER_MAP[s.tower].name}`),
      h('div.ld-desc', skinBlurb(s)),
      have
        ? h('button.btn.big' + (eq ? '.warn' : '.go'), { onclick: () => { equipSkin(s.tower, eq ? null : s.id); app.audio.play('ui'); render(); } }, eq ? 'Unequip' : 'Equip')
        : h('div.archived-note', 'Not collected yet. Roll capsules to find it.'),
      have && !towerOwned ? h('div.ld-cost', `Unlock ${TOWER_MAP[s.tower].name} in the Shop to use it in matches.`) : null,
      h('div.ld-cost', `Shown at max level. ${s.rarity === 'catastrophic' ? 'A completely different tower with its own animations.' : ''}`)
    );
  };

  const render = () => {
    clear(el);
    if (!sel) sel = (SKINS.find((s) => owned(s.id)) || SKIN_MAP['mirror.catastrophic']).id;
    const tabs = h('div.sk-tabs',
      h('button.btn.small' + (tab === 'roll' ? '.go' : '.ghost'), { onclick: () => { tab = 'roll'; render(); } }, 'Capsules'),
      h('button.btn.small' + (tab === 'collection' ? '.go' : '.ghost'), { onclick: () => { tab = 'collection'; render(); } }, `Collection ${profile.skins.owned.length}/${SKINS.length}`));
    el.append(
      topBar(app, 'Skins', () => app.showMenu()),
      h('div.shop-body', h('div.shop-left', tabs, tab === 'roll' ? rollTab() : collectionTab()), h('div.shop-stage'), detail()),
      flash ? h('div.roll-flash', { style: { '--rc': RARITIES[flash].color } }) : null
    );
    flash = null;
  };
  render();
  return el;
}

// Skin picker chips for the loadout panel.
export function skinPicker(app, tower, onChange) {
  const skins = SKINS.filter((s) => s.tower === tower);
  const cur = equippedSkin(tower);
  // the chip text wears its rarity colour so players can tell Common from Catastrophic at a glance
  const chip = (label, id, color, have = true, rarity = null) => h('button.sk-chip' + (cur === id ? '.on' : '') + (have ? '' : '.locked') + (rarity ? '.r-' + rarity : '.def'), {
    style: { '--rc': color },
    title: (rarity ? `${label} (${RARITIES[rarity].name})` : label) + (have ? '' : ' - not collected'),
    onclick: () => {
      if (!have) return app.showSkins(id);
      equipSkin(tower, id);
      app.audio.play('ui');
      onChange();
    },
  }, have ? label : '🔒 ' + label);
  return h('div.sk-picker', h('span.dl', 'Skin'),
    chip('Default', null, '#7a7f8c'),
    skins.map((s) => chip(s.name, s.id, RARITIES[s.rarity].color, owned(s.id), s.rarity)));
}
