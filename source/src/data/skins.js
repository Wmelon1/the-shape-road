// Tower skins (1.5). Every playable tower has a Common, Rare, Ultimate and Catastrophic skin (the Ultimate and
// Catastrophic skins of the last 29 towers arrived in 1.5.7). Skins never change stats, only looks.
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

// Palette themes (1.5.5): every colour of a tower is remapped onto four tones by lightness/saturation,
// so even a Common skin reads as a completely different paint job.
export const PALETTES = {
  verdant: { dark: 0x1f3a1f, mid: 0x3f7a35, light: 0xb8d88a, accent: 0xff9a2a },
  frostbite: { dark: 0x1a3050, mid: 0x4a8ad0, light: 0xdff4ff, accent: 0x7fe8ff },
  ember: { dark: 0x3a1010, mid: 0xb8301a, light: 0xffd2a0, accent: 0xffb020 },
  midnight: { dark: 0x0c0e22, mid: 0x2a3070, light: 0x8a92c8, accent: 0xc0a0ff },
  bubblegum: { dark: 0x6a2a5a, mid: 0xf07ab8, light: 0xffe0f0, accent: 0x7fe8ff },
  gilded: { dark: 0x4a3410, mid: 0xc8962a, light: 0xfff0c0, accent: 0xff4a6a },
  toxic: { dark: 0x1a2a10, mid: 0x6ad820, light: 0xe0ff8a, accent: 0xc060ff },
  royal: { dark: 0x2a1240, mid: 0x6a2ab8, light: 0xe8d8ff, accent: 0xffcf4a },
  sandstone: { dark: 0x5a4028, mid: 0xc8a070, light: 0xf4e4c4, accent: 0x2fa8b8 },
  arctic: { dark: 0x4a6a80, mid: 0xc8e8f4, light: 0xffffff, accent: 0x2a8aff },
  rust: { dark: 0x2a1a12, mid: 0x8a4a2a, light: 0xd8a880, accent: 0x4ac8a8 },
  ocean: { dark: 0x0a2a3a, mid: 0x1a8a9a, light: 0xbff4f0, accent: 0xff7a5a },
  shadow: { dark: 0x0a0a10, mid: 0x2a2a36, light: 0x6a6a80, accent: 0xff2a4a },
  coral: { dark: 0x6a2a2a, mid: 0xff7a6a, light: 0xffe0d0, accent: 0x2ad0c0 },
  mint: { dark: 0x1a5a4a, mid: 0x6adab0, light: 0xe8fff4, accent: 0xff8ab8 },
  crimson: { dark: 0x2a0a12, mid: 0xa01a2a, light: 0xe8c8c8, accent: 0xffcf4a },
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

// Ultimate + Catastrophic skins (models live in models/skins.js, skins_cata.js and skins_more.js).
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
  // 1.5.7: the remaining towers
  halo: { ult: ['Gilded Seraph', 'gilded'], cata: ['Rose Window', 'A floating stained-glass rose window. Every pane fires its own beam of coloured light.'] },
  mortar: { ult: ['Brass Bombard', 'clockwork'], cata: ['Pocket Volcano', 'A tiny volcano that hurls lava bombs high across the map.'] },
  volt: { ult: ['Neon Medusa', 'neon'], cata: ['Tesla Spire', 'A crackling Tesla coil crowned with a plasma sphere that arcs lightning from enemy to enemy.'] },
  golem: { ult: ['Jade Colossus', 'jade'], cata: ['Iron Sumo', 'A giant clockwork sumo wrestler whose stomps shake the whole road.'] },
  flak: { ult: ['Obsidian Skyguard', 'obsidian'], cata: ['Firework Festival', 'A festival stand that fills the sky with exploding fireworks.'] },
  eye: { ult: ['Void Watcher', 'void'], cata: ['Great Stone Owl', 'An ancient stone owl with burning eyes that nothing can hide from.'] },
  spike: { ult: ['Crystal Weaver', 'crystal'], cata: ['Hedgehog Fort', 'A giant armoured hedgehog that sheds its spines onto the road.'] },
  gravity: { ult: ['Singularity Monk', 'void'], cata: ['Tide Moon', 'A moon on a stone pedestal whose tides drag enemies back down the road.'] },
  hex: { ult: ['Neon Hexer', 'neon'], cata: ['Cursed Tome', 'A floating spellbook bound in chains, with a watching eye above its pages. Its curses tear shields apart.'] },
  thorn: { ult: ['Jade Bramblelord', 'jade'], cata: ['Flytrap Matriarch', 'A colossal carnivorous plant that grows a thicket of snapping jaws across the road.'] },
  mill: { ult: ['Gilded Estate', 'gilded'], cata: ["Dragon's Hoard", 'A sleeping dragon curled on a mountain of gold. It coughs up coins every wave.'] },
  drum: { ult: ['Porcelain Taiko', 'porcelain'], cata: ['Disco Stage', 'A disco stage with speakers and a spinning mirror ball that pumps up nearby towers.'] },
  beacon: { ult: ['Crystal Lighthouse', 'crystal'], cata: ['Star Observatory', 'A domed observatory whose giant telescope sweeps the sky.'] },
  commander: { ult: ['Golden Warlord', 'gilded'], cata: ['War Elephant', 'A war elephant carrying a banner tower, trumpeting orders to every tower nearby.'] },
  forge: { ult: ['Clockwork Foundry', 'clockwork'], cata: ['Workshop Bot', 'A six-armed workshop robot with a different tool in every hand.'] },
  mender: { ult: ['Porcelain Shrine', 'porcelain'], cata: ['Spirit Tree', 'A glowing spirit tree whose lantern fruit heal the Core.'] },
  hive: { ult: ['Neon Swarm', 'neon'], cata: ['Mecha Bee', 'A giant robot bumblebee with a gatling stinger.'] },
  silo: { ult: ['Sugar Rush Silo', 'candy'], cata: ['Launch Pad', 'A space shuttle on its launch tower, firing volleys of homing rockets.'] },
  bellows: { ult: ['Obsidian Furnace', 'obsidian'], cata: ['Fire Drake', 'A drake bursting out of the ground, breathing a cone of fire.'] },
  thresher: { ult: ['Clockwork Reaper', 'clockwork'], cata: ['Gear Scarab', 'A golden scarab robot whose wings are buzzsaws.'] },
  archer: { ult: ['Jade Longbow', 'jade'], cata: ['Moon Centaur', 'A star-maned centaur that fires comets from a crescent-moon bow.'] },
  kunai: { ult: ['Neon Shinobi', 'neon'], cata: ['Kitsune', 'A nine-tailed fox spirit that flings blades of fox-fire.'] },
  ballista: { ult: ['Clockwork Siege', 'clockwork'], cata: ['Narwhal Cannon', 'A giant narwhal that launches harpoons from its tusk.'] },
  cryo: { ult: ['Crystal Cryovault', 'crystal'], cata: ['Snow Globe', 'A giant snow globe with a tiny frozen village inside that lobs ice bombs.'] },
  gong: { ult: ['Porcelain Gong', 'porcelain'], cata: ['Thunderbird Totem', 'A thunderbird perched on a totem pole. Each wingbeat sends out a shockwave.'] },
  tarpit: { ult: ['Magma Trebuchet', 'obsidian'], cata: ["Witch's Cauldron", 'A giant cauldron on chicken legs that ladles boiling tar onto the road.'] },
  paladin: { ult: ['Gilded Crusader', 'gilded'], cata: ['Minotaur Gladiator', 'A minotaur gladiator swinging a huge double axe.'] },
  alchemist: { ult: ['Candy Chemist', 'candy'], cata: ['Potion Golem', 'A walking glass flask full of bubbling potion that throws smaller flasks.'] },
  binder: { ult: ['Void Jailer', 'void'], cata: ['Kraken Warden', 'A ghostly kraken whose spectral tentacles hold enemies in place.'] },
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
