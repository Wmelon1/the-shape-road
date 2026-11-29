// Tower skins (1.5). Every playable tower has a Common and a Rare skin; the first batch of ten towers also has
// an Ultimate and a Catastrophic skin (the rest arrive in 1.5.x). Skins never change stats, only looks.
//   Common       palette recolor
//   Rare         recolor + an extra parts kit (crown, banners, runes, dish...)
//   Ultimate     a whole new material style + tower-specific extras
//   Catastrophic a completely different model with its own animations
import { TOWERS } from './towers.js';

export const RARITIES = {
  common: { name: 'Common', color: '#a8b4c4', weight: 60, refund: 15 },
  rare: { name: 'Rare', color: '#4fa8ff', weight: 28, refund: 40 },
  ultimate: { name: 'Ultimate', color: '#c06cff', weight: 10, refund: 100 },
  catastrophic: { name: 'Catastrophic', color: '#ff4a3a', weight: 2, refund: 300 },
};
export const RARITY_ORDER = ['common', 'rare', 'ultimate', 'catastrophic'];
export const ROLL_COST = 150;
export const ROLL10_COST = 1350;
export const PITY = 60; // a Catastrophic is guaranteed by this roll

// Palette recolors: target hue (deg), saturation and lightness multipliers.
export const PALETTES = {
  verdant: { hue: 122, s: 1.0, l: 1.0 },
  frostbite: { hue: 196, s: 0.9, l: 1.12 },
  ember: { hue: 14, s: 1.1, l: 1.0 },
  midnight: { hue: 232, s: 0.85, l: 0.62 },
  bubblegum: { hue: 328, s: 0.75, l: 1.18 },
  gilded: { hue: 44, s: 1.0, l: 1.05 },
  toxic: { hue: 92, s: 1.2, l: 1.05 },
  royal: { hue: 276, s: 1.0, l: 0.95 },
  sandstone: { hue: 36, s: 0.45, l: 1.12 },
  arctic: { hue: 190, s: 0.35, l: 1.3 },
  rust: { hue: 22, s: 0.7, l: 0.78 },
  ocean: { hue: 176, s: 0.9, l: 0.95 },
  shadow: { hue: 262, s: 0.4, l: 0.5 },
  coral: { hue: 8, s: 0.8, l: 1.15 },
  mint: { hue: 152, s: 0.5, l: 1.25 },
  crimson: { hue: 350, s: 1.1, l: 0.8 },
};

// [tower, common name, common palette, rare name, rare palette, rare kit]
const TABLE = [
  ['pellet', 'Jungle Ops', 'verdant', 'Royal Guard', 'crimson', 'regal'],
  ['cannon', 'Rust Bucket', 'rust', 'Steam Admiral', 'gilded', 'steam'],
  ['prism', 'Rose Quartz', 'bubblegum', 'Moon Knight', 'midnight', 'celestial'],
  ['halo', 'Dusk Seraph', 'royal', 'Sun Seraph', 'gilded', 'celestial'],
  ['rail', 'Arctic Spire', 'arctic', 'Signal Tower', 'ocean', 'tech'],
  ['blade', 'Shadow Dancer', 'shadow', 'Ember Dancer', 'ember', 'infernal'],
  ['mortar', 'Desert Dome', 'sandstone', 'Rune Bunker', 'royal', 'arcane'],
  ['volt', 'Toxic Jelly', 'toxic', 'Abyss Jelly', 'midnight', 'arcane'],
  ['sage', 'Coral Sage', 'coral', 'Grove Sage', 'verdant', 'nature'],
  ['frost', 'Mint Wisp', 'mint', 'Glacier Wisp', 'arctic', 'frost'],
  ['golem', 'Sandstone Golem', 'sandstone', 'Mossback Golem', 'verdant', 'nature'],
  ['flak', 'Ocean Battery', 'ocean', 'Radar Ace', 'midnight', 'tech'],
  ['eye', 'Crimson Gaze', 'crimson', 'Mystic Eye', 'royal', 'arcane'],
  ['spike', 'Frost Weaver', 'frostbite', 'Infernal Weaver', 'crimson', 'infernal'],
  ['gravity', 'Void Monk', 'shadow', 'Star Monk', 'midnight', 'celestial'],
  ['hex', 'Jade Breaker', 'verdant', 'Ember Breaker', 'ember', 'infernal'],
  ['thorn', 'Autumn Warden', 'rust', 'Bloom Warden', 'bubblegum', 'nature'],
  ['mill', 'Sunset Mill', 'coral', 'Royal Granary', 'gilded', 'regal'],
  ['drum', 'Midnight Drummer', 'midnight', 'Festival Drummer', 'coral', 'regal'],
  ['beacon', 'Ocean Beacon', 'ocean', 'Lighthouse Spire', 'arctic', 'tech'],
  ['commander', 'Desert Commander', 'sandstone', 'Grand Marshal', 'royal', 'regal'],
  ['forge', 'Cold Forge', 'frostbite', 'Hellforge', 'ember', 'steam'],
  ['mender', 'Mint Lantern', 'mint', 'Holy Lantern', 'gilded', 'celestial'],
  ['hive', 'Toxic Hive', 'toxic', 'Clockwork Hive', 'rust', 'steam'],
  ['silo', 'Arctic Silo', 'arctic', 'Warhead Silo', 'crimson', 'tech'],
  ['bellows', 'Bluefire Bellows', 'frostbite', 'Dragon Bellows', 'crimson', 'infernal'],
  ['thresher', 'Rusty Thresher', 'rust', 'Harvest King', 'gilded', 'regal'],
  ['nova', 'Abyss Cannon', 'shadow', 'Aurora Cannon', 'mint', 'celestial'],
  ['mirror', 'Moon Mirror', 'arctic', 'Sun Temple', 'gilded', 'arcane'],
  ['archer', 'Forest Archer', 'verdant', 'Starlight Archer', 'royal', 'celestial'],
  ['kunai', 'Crimson Shade', 'crimson', 'Spirit Shade', 'mint', 'arcane'],
  ['storm', 'Sunny Caller', 'gilded', 'Typhoon Caller', 'ocean', 'frost'],
  ['ballista', 'Bone Ballista', 'sandstone', 'Kraken Hunter', 'ocean', 'steam'],
  ['cryo', 'Magma Battery', 'ember', 'Polar Battery', 'arctic', 'frost'],
  ['gong', 'Jade Gong', 'mint', 'Temple Gong', 'gilded', 'regal'],
  ['tarpit', 'Sap Pitcher', 'verdant', 'Brimstone Pitcher', 'ember', 'infernal'],
  ['paladin', 'Obsidian Paladin', 'shadow', 'Dawn Paladin', 'gilded', 'celestial'],
  ['alchemist', 'Coral Alchemist', 'coral', 'Plague Alchemist', 'toxic', 'arcane'],
  ['binder', 'Bone Warden', 'sandstone', 'Spirit Warden', 'frostbite', 'arcane'],
];

// First batch of Ultimate + Catastrophic skins (models live in models/skins_*.js).
const BIG = {
  mirror: { ult: ['Porcelain Heliostat', 'porcelain'], cata: ['The Solar Eye', 'A black monolith with a burning eye. Its mirrors bounce the sunbeam around the rig before it fires. Designed by a very special guest.'] },
  pellet: { ult: ['Neon Trooper', 'neon'], cata: ['Star Ranger', 'A cosmic ranger in a bubble helmet with a jetpack and a ray blaster.'] },
  cannon: { ult: ['Obsidian Battery', 'obsidian'], cata: ['Galleon Deck', 'A tiny pirate ship that broadsides the road from its own little sea.'] },
  frost: { ult: ['Crystal Wisp', 'crystal'], cata: ['Aurora Phoenix', 'An ice phoenix trailing ribbons of aurora.'] },
  prism: { ult: ['Neon Lancer', 'neon'], cata: ['Celestial Lancer', 'A knight woven from the night sky, wielding a lance of starlight.'] },
  blade: { ult: ['Porcelain Dancer', 'porcelain'], cata: ['Sakura Ronin', 'A wandering ronin whose blades scatter cherry blossoms.'] },
  sage: { ult: ['Obsidian Seer', 'obsidian'], cata: ['Event Horizon', 'A sorcerer crowned by a swirling black hole.'] },
  rail: { ult: ['Crystal Spire', 'crystal'], cata: ['Orbital Railgun', 'A satellite cannon with solar wings and a coil-lit rail.'] },
  nova: { ult: ['Clockwork Nova', 'clockwork'], cata: ['Supernova Reactor', 'A caged star spinning inside gyroscope rings.'] },
  storm: { ult: ['Neon Tempest', 'neon'], cata: ['Thunder Titan', 'A storm-cloud titan with a lightning crown.'] },
};

export const SKINS = [];
for (const [tower, cn, cp, rn, rp, kit] of TABLE) {
  SKINS.push({ id: `${tower}.common`, tower, rarity: 'common', name: cn, palette: cp });
  SKINS.push({ id: `${tower}.rare`, tower, rarity: 'rare', name: rn, palette: rp, kit });
  const big = BIG[tower];
  if (big) {
    SKINS.push({ id: `${tower}.ultimate`, tower, rarity: 'ultimate', name: big.ult[0], style: big.ult[1] });
    SKINS.push({ id: `${tower}.catastrophic`, tower, rarity: 'catastrophic', name: big.cata[0], desc: big.cata[1] });
  }
}
export const SKIN_MAP = Object.fromEntries(SKINS.map((s) => [s.id, s]));
export const skinsFor = (tower) => SKINS.filter((s) => s.tower === tower);
export const towerName = (id) => (TOWERS.find((t) => t.id === id) || {}).name || id;

// One roll: rarity by weight (or forced Catastrophic at pity), then a random skin of that rarity.
export function rollOne(rand, pityCount) {
  let rarity;
  if (pityCount + 1 >= PITY) rarity = 'catastrophic';
  else {
    const tot = RARITY_ORDER.reduce((a, r) => a + RARITIES[r].weight, 0);
    let v = rand() * tot;
    rarity = RARITY_ORDER.find((r) => (v -= RARITIES[r].weight) <= 0) || 'common';
  }
  const pool = SKINS.filter((s) => s.rarity === rarity);
  return pool[Math.floor(rand() * pool.length)];
}
