// Enemy roster. Every mode (except Endless) has its own themed family.
//   threat: wave budget cost, wave: first wave it may appear, size: model scale.
//   traits: flying, stealth, armor (0..1), shield, regen (fraction/s), heal, shieldAura, speedAura, summon, split, charge.

export const ENEMIES = {
  // ===================================================================== EASY - Meadow Sprites
  bloblet: { name: 'Bloblet', mode: 'easy', hp: 14, speed: 3.0, reward: 4, dmg: 1, threat: 1, wave: 1, size: 0.85, desc: 'A bouncy little sprite. Mostly harmless.' },
  hopper: { name: 'Pebble Hopper', mode: 'easy', hp: 28, speed: 2.6, reward: 5, dmg: 1, threat: 1.8, wave: 3, size: 0.9, desc: 'Hops along in big leaps.' },
  dartwisp: { name: 'Dart Wisp', mode: 'easy', hp: 10, speed: 5.4, reward: 4, dmg: 1, threat: 1.3, wave: 4, size: 0.8, desc: 'Fast and fragile.' },
  moth: { name: 'Petal Moth', mode: 'easy', hp: 22, speed: 3.2, reward: 6, dmg: 1, threat: 2, wave: 6, size: 0.9, flying: true, desc: 'Flutters over the road. Needs towers that hit flying enemies.' },
  cubby: { name: 'Cubby Tank', mode: 'easy', hp: 95, speed: 1.8, reward: 10, dmg: 3, threat: 5, wave: 7, size: 1.1, armor: 0.2, desc: 'A sturdy block with light armor.' },
  twinkle: { name: 'Twinkle Pair', mode: 'easy', hp: 42, speed: 2.6, reward: 6, dmg: 2, threat: 3, wave: 9, size: 1.0, split: { unit: 'twinklet', count: 2 }, desc: 'Splits into two Twinklets when popped.' },
  twinklet: { name: 'Twinklet', mode: 'easy', hp: 14, speed: 3.6, reward: 2, dmg: 1, threat: 0, wave: 99, size: 0.6, child: true, desc: 'Half of a Twinkle Pair.' },
  mossback: { name: 'Mossback', mode: 'easy', hp: 130, speed: 1.7, reward: 12, dmg: 3, threat: 6, wave: 12, size: 1.15, regen: 0.02, desc: 'Slowly regenerates health.' },
  glimmer: { name: 'Shy Glimmer', mode: 'easy', hp: 34, speed: 3.4, reward: 7, dmg: 1, threat: 2.5, wave: 14, size: 0.85, stealth: true, desc: 'Hidden! Only towers with detection can target it.' },
  grandbloblet: { name: 'Grand Bloblet', mode: 'easy', hp: 1100, speed: 0.75, reward: 120, dmg: 20, size: 2.4, mini: true, abilities: [{ type: 'stomp', cd: 9, radius: 6, stun: 1.5 }, { type: 'summon', cd: 13, unit: 'bloblet', count: 3 }], desc: 'MINIBOSS. Its bounces stun nearby towers.' },
  briarbrute: { name: 'Briar Brute', mode: 'easy', hp: 2400, speed: 0.7, reward: 180, dmg: 30, size: 2.4, mini: true, armor: 0.15, abilities: [{ type: 'snipe', cd: 7, stun: 2.5, range: 14 }, { type: 'summon', cd: 15, unit: 'hopper', count: 2 }], desc: 'MINIBOSS. Hurls thorns that stun a tower.' },
  thornhorn: { name: 'The Thornhorn King', mode: 'easy', hp: 9000, speed: 0.62, reward: 600, dmg: 9999, size: 3.2, boss: true, armor: 0.15, abilities: [{ type: 'stomp', cd: 10, radius: 9, stun: 2 }, { type: 'summon', cd: 16, unit: 'hopper', count: 3 }], phase2: { speed: 1.6, abilities: [{ type: 'stomp', cd: 8, radius: 10, stun: 2.2 }, { type: 'summon', cd: 14, unit: 'cubby', count: 1 }] }, desc: 'FINAL BOSS of Easy. A crowned bramble titan.' },

  // ===================================================================== NORMAL - Clockwork Brigade
  cogwalker: { name: 'Cog Walker', mode: 'normal', hp: 30, speed: 2.9, reward: 5, dmg: 1, threat: 1, wave: 1, size: 0.95, desc: 'A wind-up soldier ticking down the road.' },
  springrunner: { name: 'Spring Runner', mode: 'normal', hp: 22, speed: 5.6, reward: 5, dmg: 1, threat: 1.4, wave: 3, size: 0.9, desc: 'Boing! Very fast.' },
  swarmbolt: { name: 'Bolt Swarmling', mode: 'normal', hp: 9, speed: 4.0, reward: 1, dmg: 1, threat: 0.35, wave: 5, size: 0.55, desc: 'Tiny bolts that come in huge swarms.' },
  gyrodrone: { name: 'Gyro Drone', mode: 'normal', hp: 45, speed: 3.5, reward: 7, dmg: 1, threat: 2.2, wave: 6, size: 0.95, flying: true, desc: 'A rotor drone. Flying.' },
  brassbrute: { name: 'Brass Brute', mode: 'normal', hp: 230, speed: 1.9, reward: 14, dmg: 4, threat: 6, wave: 8, size: 1.25, armor: 0.3, desc: 'Armored clockwork muscle.' },
  shieldbearer: { name: 'Tin Shieldbearer', mode: 'normal', hp: 80, shield: 120, speed: 2.4, reward: 12, dmg: 2, threat: 5, wave: 11, size: 1.0, desc: 'Its shield must be broken first.' },
  windscout: { name: 'Wind-up Scout', mode: 'normal', hp: 60, speed: 3.6, reward: 8, dmg: 1, threat: 3, wave: 13, size: 0.9, stealth: true, desc: 'Hidden clockwork spy.' },
  menderbot: { name: 'Mender Bot', mode: 'normal', hp: 130, speed: 2.3, reward: 14, dmg: 2, threat: 6, wave: 15, size: 1.0, heal: { radius: 5, amount: 0.06, cd: 2.5 }, desc: 'Repairs nearby enemies.' },
  crankcarrier: { name: 'Crank Carrier', mode: 'normal', hp: 280, speed: 2.1, reward: 15, dmg: 3, threat: 8, wave: 18, size: 1.15, armor: 0.15, split: { unit: 'swarmbolt', count: 5 }, desc: 'Releases a swarm when destroyed.' },
  steamroller: { name: 'Steam Roller', mode: 'normal', hp: 950, speed: 1.4, reward: 30, dmg: 8, threat: 18, wave: 21, size: 1.5, armor: 0.45, desc: 'A slow, enormously tough juggernaut.' },
  tickhound: { name: 'Tick Hound', mode: 'normal', hp: 190, speed: 4.4, reward: 12, dmg: 2, threat: 7, wave: 24, size: 1.05, desc: 'A fast clockwork hound.' },
  grandgear: { name: 'Grand Gearwork', mode: 'normal', hp: 3800, speed: 0.68, reward: 300, dmg: 25, size: 2.6, mini: true, armor: 0.3, abilities: [{ type: 'snipe', cd: 7, stun: 3, range: 16 }, { type: 'summon', cd: 15, unit: 'cogwalker', count: 3 }], desc: 'MINIBOSS. Throws gears that jam towers.' },
  mainspring: { name: 'Mainspring Juggernaut', mode: 'normal', hp: 6500, speed: 0.65, reward: 450, dmg: 35, size: 2.6, mini: true, armor: 0.35, charge: { cd: 6, mul: 3, dur: 1.2 }, abilities: [{ type: 'stomp', cd: 11, radius: 8, stun: 2 }], desc: 'MINIBOSS. Heavily armored, lunges forward.' },
  chronarch: { name: 'Chronarch, the Clock Colossus', mode: 'normal', hp: 28000, speed: 0.58, reward: 1200, dmg: 9999, size: 3.6, boss: true, armor: 0.35, speedAura: { radius: 8, mul: 1.3 }, abilities: [{ type: 'stomp', cd: 14, radius: 12, stun: 3, fx: 'time' }, { type: 'summon', cd: 15, unit: 'gyrodrone', count: 3 }], phase2: { speed: 1.25, heal: 0.1, abilities: [{ type: 'stomp', cd: 10, radius: 13, stun: 3, fx: 'time' }, { type: 'summon', cd: 13, unit: 'tickhound', count: 2 }, { type: 'curse', cd: 16, radius: 99, mul: 0.7, dur: 5 }] }, desc: 'FINAL BOSS of Normal. Freezes time around it.' },

  // ===================================================================== HARD - Obsidian Legion
  emberimp: { name: 'Ember Imp', mode: 'hard', hp: 60, speed: 4.6, reward: 6, dmg: 1, threat: 1.2, wave: 1, size: 0.85, desc: 'A cackling spark of flame.' },
  obsknight: { name: 'Obsidian Knight', mode: 'hard', hp: 170, speed: 2.6, reward: 10, dmg: 2, threat: 2.5, wave: 1, size: 1.1, armor: 0.35, desc: 'Black-glass armored soldier.' },
  magmacrawler: { name: 'Magma Crawler', mode: 'hard', hp: 260, speed: 2.4, reward: 12, dmg: 2, threat: 3.5, wave: 4, size: 1.1, regen: 0.025, desc: 'Molten spider that heals itself.' },
  shadestalker: { name: 'Shade Stalker', mode: 'hard', hp: 140, speed: 4.2, reward: 10, dmg: 2, threat: 3, wave: 6, size: 1.0, stealth: true, desc: 'A hidden blade in the dark.' },
  cinderwyrm: { name: 'Cinder Wyvernling', mode: 'hard', hp: 200, speed: 3.6, reward: 12, dmg: 2, threat: 3.5, wave: 7, size: 1.1, flying: true, desc: 'A small flying drake.' },
  splinter: { name: 'Splinter Shard', mode: 'hard', hp: 520, speed: 2.6, reward: 14, dmg: 3, threat: 8, wave: 10, size: 1.15, split: { unit: 'shardmite', count: 3 }, desc: 'Shatters into Shard Mites.' },
  shardmite: { name: 'Shard Mite', mode: 'hard', hp: 90, speed: 4.0, reward: 3, dmg: 1, threat: 0, wave: 99, size: 0.6, child: true, desc: 'A skittering crystal fragment.' },
  basalt: { name: 'Basalt Behemoth', mode: 'hard', hp: 1700, speed: 1.5, reward: 40, dmg: 10, threat: 20, wave: 12, size: 1.6, armor: 0.55, desc: 'A walking mountain of obsidian.' },
  pyrepriest: { name: 'Pyre Priest', mode: 'hard', hp: 460, speed: 2.2, reward: 22, dmg: 3, threat: 9, wave: 14, size: 1.1, heal: { radius: 6, amount: 0.05, cd: 3 }, shieldAura: { radius: 6, amount: 0.15, cd: 5 }, desc: 'Heals and shields its allies.' },
  flameherald: { name: 'Flame Herald', mode: 'hard', hp: 380, speed: 2.6, reward: 18, dmg: 3, threat: 8, wave: 17, size: 1.1, speedAura: { radius: 6, mul: 1.35 }, desc: 'Its war horn speeds up nearby enemies.' },
  warlock: { name: 'Warlock Prism', mode: 'hard', hp: 300, shield: 620, speed: 2.4, reward: 20, dmg: 3, threat: 10, wave: 20, size: 1.1, flying: true, desc: 'A flying shielded prism.' },
  moltenram: { name: 'Molten Ram', mode: 'hard', hp: 920, speed: 2.4, reward: 26, dmg: 5, threat: 14, wave: 23, size: 1.35, armor: 0.3, charge: { cd: 5, mul: 3, dur: 1.2 }, desc: 'Periodically charges at triple speed.' },
  ashwraith: { name: 'Ash Wraith', mode: 'hard', hp: 420, speed: 3.2, reward: 20, dmg: 3, threat: 10, wave: 27, size: 1.05, flying: true, stealth: true, desc: 'Hidden AND flying. Terrifying.' },
  ironclad: { name: 'Ironclad Warlord', mode: 'hard', hp: 4200, speed: 0.68, reward: 500, dmg: 25, size: 2.7, mini: true, armor: 0.4, abilities: [{ type: 'shieldUp', cd: 15, amount: 0.2 }, { type: 'warcry', cd: 12, radius: 12, mul: 1.5, dur: 4 }], desc: 'MINIBOSS. Raises shields and rallies its troops.' },
  hydra: { name: 'Infernal Hydra', mode: 'hard', hp: 12000, speed: 0.64, reward: 800, dmg: 35, size: 3.0, mini: true, armor: 0.3, abilities: [{ type: 'stomp', cd: 10, radius: 10, stun: 2.5, fx: 'fire' }, { type: 'summon', cd: 14, unit: 'emberimp', count: 4 }], desc: 'MINIBOSS. Three heads breathe stunning fire.' },
  vulkaros: { name: 'Vulkaros, the Molten Sovereign', mode: 'hard', hp: 84000, speed: 0.26, reward: 2500, dmg: 9999, size: 4.2, boss: true, armor: 0.35, abilities: [{ type: 'stomp', cd: 12, radius: 14, stun: 3, fx: 'fire', spawn: { unit: 'emberimp', count: 3 } }, { type: 'harden', cd: 24, mul: 0.3, dur: 4 }], phase2: { speed: 1.1, abilities: [{ type: 'stomp', cd: 10, radius: 15, stun: 3, fx: 'fire', spawn: { unit: 'moltenram', count: 1 } }, { type: 'meteorRain', cd: 9, count: 4, stun: 2.5 }, { type: 'harden', cd: 20, mul: 0.3, dur: 4 }] }, desc: 'FINAL BOSS of Hard. A king of living magma.' },

  // ===================================================================== CATASTROPHIC - Ancient Ruins
  rubble: { name: 'Rubble Wanderer', mode: 'cata', hp: 240, speed: 2.8, reward: 6, dmg: 1, threat: 1, wave: 1, size: 1.0, desc: 'Stones of a fallen temple, walking again.' },
  glyphwisp: { name: 'Glyph Wisp', mode: 'cata', hp: 150, speed: 5.6, reward: 6, dmg: 1, threat: 1.3, wave: 2, size: 0.85, desc: 'A fleeing tablet of glowing runes.' },
  pillar: { name: 'Pillar Sentinel', mode: 'cata', hp: 720, speed: 2.0, reward: 14, dmg: 2, threat: 3.5, wave: 4, size: 1.2, armor: 0.4, desc: 'A broken column that refuses to fall.' },
  sphinxling: { name: 'Sphinxling', mode: 'cata', hp: 430, speed: 4.8, reward: 10, dmg: 2, threat: 2.5, wave: 6, size: 1.05, desc: 'A small stone guardian cat.' },
  obelisk: { name: 'Obelisk Drifter', mode: 'cata', hp: 620, speed: 2.8, reward: 14, dmg: 2, threat: 3.5, wave: 8, size: 1.1, flying: true, desc: 'A floating obelisk ringed by stones.' },
  sarcophagus: { name: 'Sarcophagus Bearer', mode: 'cata', hp: 1550, speed: 2.0, reward: 20, dmg: 4, threat: 8, wave: 10, size: 1.3, armor: 0.3, split: { unit: 'relichusk', count: 3 }, desc: 'Something stirs inside...' },
  relichusk: { name: 'Relic Husk', mode: 'cata', hp: 300, speed: 3.2, reward: 4, dmg: 1, threat: 0, wave: 99, size: 0.8, child: true, desc: 'A wrapped servant freed from its tomb.' },
  specter: { name: 'Veiled Specter', mode: 'cata', hp: 720, speed: 4.4, reward: 16, dmg: 2, threat: 5, wave: 12, size: 1.05, stealth: true, desc: 'A hidden mask drifting under old cloth.' },
  shrinekeeper: { name: 'Shrine Keeper', mode: 'cata', hp: 1150, speed: 2.1, reward: 24, dmg: 3, threat: 8, wave: 13, size: 1.15, heal: { radius: 6, amount: 0.05, cd: 2.5 }, desc: 'A walking shrine that restores its kin.' },
  scarab: { name: 'Gilded Scarab', mode: 'cata', hp: 520, shield: 1250, speed: 4.8, reward: 20, dmg: 2, threat: 7, wave: 17, size: 1.0, flying: true, desc: 'A flying golden beetle with a shell shield.' },
  mosscolossus: { name: 'Moss Colossus', mode: 'cata', hp: 7200, speed: 1.4, reward: 60, dmg: 15, threat: 30, wave: 18, size: 1.8, armor: 0.35, regen: 0.015, desc: 'An overgrown boulder giant.' },
  ruingolem: { name: 'Ruin Golem', mode: 'cata', hp: 4300, speed: 1.6, reward: 45, dmg: 12, threat: 22, wave: 21, size: 1.65, armor: 0.6, desc: 'Temple blocks bound by a jade heart.' },
  monolith: { name: 'Echo Monolith', mode: 'cata', hp: 3600, speed: 1.5, reward: 40, dmg: 10, threat: 18, wave: 24, size: 1.6, armor: 0.3, summon: { unit: 'glyphwisp', count: 3, cd: 6 }, desc: 'Echoes out new Glyph Wisps.' },
  sunidol: { name: 'Sunstone Idol', mode: 'cata', hp: 2700, speed: 2.0, reward: 35, dmg: 6, threat: 14, wave: 27, size: 1.4, shieldAura: { radius: 7, amount: 0.25, cd: 6 }, desc: 'Blesses nearby enemies with sunstone shields.' },
  templehound: { name: 'Temple Hound', mode: 'cata', hp: 1850, speed: 5.8, reward: 22, dmg: 4, threat: 9, wave: 30, size: 1.15, desc: 'A jackal of black stone. Blindingly fast.' },
  weeping: { name: 'The Weeping Statue', mode: 'cata', hp: 8500, speed: 1.32, reward: 900, dmg: 18, size: 3.0, mini: true, armor: 0.4, abilities: [{ type: 'stomp', cd: 11, radius: 14, stun: 3.5, fx: 'stone' }], desc: 'MINIBOSS. Its sorrow petrifies towers.' },
  dawnwarden: { name: 'Gatewarden of Dawn', mode: 'cata', hp: 32000, speed: 0.62, reward: 1100, dmg: 22, size: 3.1, mini: true, armor: 0.45, abilities: [{ type: 'snipe', cd: 6, stun: 4, range: 20 }, { type: 'shieldUp', cd: 18, amount: 0.15 }], desc: 'MINIBOSS. One of two eternal gate guardians.' },
  duskwarden: { name: 'Gatewarden of Dusk', mode: 'cata', hp: 32000, speed: 0.62, reward: 1100, dmg: 22, size: 3.1, mini: true, armor: 0.45, abilities: [{ type: 'stomp', cd: 10, radius: 12, stun: 3, fx: 'stone' }, { type: 'warcry', cd: 14, radius: 14, mul: 1.4, dur: 4 }], desc: 'MINIBOSS. The other eternal gate guardian.' },
  pharaoh: { name: 'The Hollow Pharaoh', mode: 'cata', hp: 30000, speed: 0.6, reward: 1600, dmg: 30, size: 3.3, mini: true, armor: 0.4, abilities: [{ type: 'summon', cd: 12, unit: 'relichusk', count: 5 }, { type: 'curse', cd: 14, radius: 14, mul: 0.6, dur: 6 }], desc: 'MINIBOSS. Curses towers and raises the dead.' },
  aeon: { name: 'Aeon, the Sunken Colossus', mode: 'cata', hp: 190000, speed: 0.52, reward: 6000, dmg: 9999, size: 5.0, boss: true, armor: 0.45, abilities: [{ type: 'stomp', cd: 13, radius: 16, stun: 3.5, fx: 'stone' }, { type: 'curse', cd: 20, radius: 99, mul: 0.65, dur: 6 }, { type: 'summon', cd: 15, unit: 'pillar', count: 3 }], phase2: { speed: 1.2, armor: 0.2, slowImmune: true, abilities: [{ type: 'stomp', cd: 10, radius: 17, stun: 3.5, fx: 'stone' }, { type: 'curse', cd: 16, radius: 99, mul: 0.6, dur: 6 }, { type: 'summon', cd: 14, unit: 'ruingolem', count: 1 }, { type: 'meteorRain', cd: 9, count: 5, stun: 3 }] }, desc: 'FINAL BOSS of Catastrophic. A drowned titan of a forgotten age.' },
};

// Global tuning pass: brisker pacing for everyone, a gentler Meadow for new players.
// 1.4: Normal +12% HP; the Ancient Ruins hit harder (0.32 -> 0.38) so Catastrophic sits above Hard.
const SPEED_SCALE = 1.32;
const HP_SCALE = { easy: 0.72, normal: 1.12, hard: 0.55, cata: 0.38 };
const BOSS_SCALE = { easy: 0.72, normal: 1, hard: 1, cata: 1 };
for (const [id, e] of Object.entries(ENEMIES)) {
  e.id = id;
  e.speed = +(e.speed * SPEED_SCALE).toFixed(2);
  const k = (e.boss || e.mini ? BOSS_SCALE : HP_SCALE)[e.mode] ?? 1;
  e.hp = Math.round(e.hp * k);
  if (e.shield) e.shield = Math.round(e.shield * k);
}

export const MODE_THEMES = {
  easy: { name: 'Meadow Sprites', color: '#7be495' },
  normal: { name: 'Clockwork Brigade', color: '#e6b04a' },
  hard: { name: 'Obsidian Legion', color: '#ff5a4a' },
  cata: { name: 'Ancient Ruins', color: '#3ff0d0' },
};
