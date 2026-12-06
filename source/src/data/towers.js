import { TOWERS_V13 } from './towers_v13.js';

// All towers (25 originals here, 16 more from 1.3 in towers_v13.js). Each upgrade "set"s absolute stat values (cumulative with earlier levels).
// kind drives the behaviour in game/towers.js. Visual changes per level live in models/towers.js.

export const CATS = {
  offense: { name: 'Offense', color: '#ff6b5a', desc: 'High damage dealers.' },
  defense: { name: 'Defense', color: '#4fa8ff', desc: 'Reliable backliners & specialists.' },
  support: { name: 'Support', color: '#ffd24a', desc: 'Buffs, economy and utility.' },
};

// 1.7: value tiers. Starter: cheap and strong early, falls off late. Intermediate: allrounders and specialists.
// Advanced: expensive to place, huge late-game value. Archived towers have no tier.
export const TIERS = {
  starter: { name: 'Starter', color: '#8fe07a', desc: 'Cheap and strong early, but falls off late.' },
  intermediate: { name: 'Intermediate', color: '#5ec8ff', desc: 'Allrounders and specialists with useful mechanics.' },
  advanced: { name: 'Advanced', color: '#d08cff', desc: 'Expensive to place, with huge late-game value.' },
};
export const TIER_ORDER = ['starter', 'intermediate', 'advanced'];

export const TOWERS = [
  // ------------------------------------------------------------------ OFFENSE
  {
    id: 'pellet', name: 'Pellet Trooper', cat: 'offense', tier: 'starter', cost: 150, price: 0, r: 1.0, kind: 'bullet',
    desc: 'A plucky orb-folk rifleman. Cheap, quick and dependable.',
    base: { dmg: 4, cd: 0.5, range: 11, air: true, proj: 'pellet', pspd: 60 },
    ups: [
      { name: 'Steel Helmet', cost: 50, set: { dmg: 5 } },
      { name: 'Scout Visor', cost: 75, set: { range: 13, detect: true } },
      { name: 'Shoulder Plates', cost: 125, set: { dmg: 6, cd: 0.45 } },
      { name: 'Drum Magazine', cost: 175, set: { cd: 0.36 } },
      { name: 'Dual Wield', cost: 250, set: { cd: 0.28 } },
      { name: 'Minigun Arms', cost: 325, set: { cd: 0.21 } },
      { name: 'Crowned Marksman', cost: 400, set: { dmg: 6.4, cd: 0.2, range: 15, ap: 0.5 } },
    ],
  },
  {
    id: 'cannon', name: 'Boomstack Cannon', cat: 'offense', tier: 'starter', cost: 300, price: 0, r: 1.3, kind: 'splash',
    desc: 'A stacked artillery turret with a soot-puffing chimney that lobs explosive shells. Ground only.',
    base: { dmg: 10, cd: 1.6, range: 12, splash: 2.6, air: false, proj: 'shell', pspd: 34 },
    ups: [
      { name: 'Reinforced Barrel', cost: 100, set: { dmg: 13, range: 13 } },
      { name: 'Bigger Shells', cost: 200, set: { dmg: 17, splash: 3 } },
      { name: 'Double Stack', cost: 350, set: { dmg: 20, cd: 1.2 } },
      { name: 'Armor Plating', cost: 550, set: { dmg: 26, ap: 0.4, stun: 0.2 } },
      { name: 'Triple Stack', cost: 950, set: { dmg: 32, cd: 0.95, splash: 3.4 } },
      { name: 'Heavy Ordnance', cost: 1500, set: { dmg: 38, splash: 3.5, burn: 6 } },
    ],
  },
  {
    id: 'prism', name: 'Prism Lancer', cat: 'offense', tier: 'advanced', cost: 1600, price: 1500, r: 1.1, kind: 'beam', limit: 4,
    desc: 'A crystal-clad orb knight whose lance focuses a beam. Damage ramps up the longer it stays locked on.',
    base: { dmg: 2.5, cd: 0.1, range: 11, air: true, ramp: 3, rampT: 3 },
    ups: [
      { name: 'Orbit Shard', cost: 400, set: { dmg: 3.5 } },
      { name: 'Focusing Ring', cost: 800, set: { range: 13, ramp: 3.5, dmg: 4 } },
      { name: 'Grand Crystal', cost: 1400, set: { dmg: 7 } },
      { name: 'Satellite Prisms', cost: 2500, set: { dmg: 10, ap: 0.6 } },
      { name: 'Radiant Halo', cost: 5400, set: { dmg: 14, ramp: 4 } },
      { name: 'Twin Prism', cost: 13700, set: { dmg: 16, multi: 2 } },
    ],
  },
  {
    id: 'halo', name: 'Shard Halo', cat: 'offense', tier: 'starter', cost: 275, price: 300, r: 1.0, kind: 'burst',
    desc: 'A floating seraph wrapped in spinning shard rings that fires at several enemies at once.',
    base: { dmg: 4, cd: 1.0, range: 10, multi: 3, air: true, proj: 'shard', pspd: 40 },
    ups: [
      { name: 'Extra Shards', cost: 125, set: { multi: 4 } },
      { name: 'Second Ring', cost: 225, set: { dmg: 6, range: 11 } },
      { name: 'Spiked Core', cost: 400, set: { cd: 0.8, multi: 5 } },
      { name: 'Third Ring', cost: 700, set: { dmg: 8, multi: 6 } },
      { name: 'Golden Halo', cost: 1100, set: { dmg: 10, multi: 8, cd: 0.75 } },
    ],
  },
  {
    id: 'rail', name: 'Railspire', cat: 'offense', tier: 'advanced', cost: 1500, price: 1900, r: 1.1, kind: 'rail',
    desc: 'A towering sniper that fires piercing rail slugs across the whole field.',
    base: { dmg: 40, cd: 2.8, range: 30, pierce: 3, air: true, ap: 0.5 },
    ups: [
      { name: 'Precision Scope', cost: 400, set: { dmg: 60 } },
      { name: 'Long Rails', cost: 800, set: { range: 38, detect: true } },
      { name: 'Charged Coils', cost: 1600, set: { dmg: 90, cd: 2.2 } },
      { name: 'Stabilizer Fins', cost: 3400, set: { dmg: 140, pierce: 5 } },
      { name: 'Capacitor Orbs', cost: 6800, set: { dmg: 220, cd: 1.8 } },
      { name: 'Crown of Rails', cost: 13500, set: { dmg: 420, pierce: 8, cd: 1.5 } },
    ],
  },
  {
    id: 'blade', name: 'Blade Dancer', cat: 'offense', tier: 'intermediate', cost: 650, price: 1000, r: 1.0, kind: 'melee',
    desc: 'A graceful fighter whose orbiting blades shred everything nearby. Ground only.',
    base: { dmg: 6, cd: 0.45, range: 5.5, multi: 3, air: false },
    ups: [
      { name: 'Third Blade', cost: 225, set: { dmg: 7, multi: 4 } },
      { name: 'Dancer Mask', cost: 450, set: { range: 6.5 } },
      { name: 'Long Blades', cost: 900, set: { dmg: 10, cd: 0.4 } },
      { name: 'Quad Blades', cost: 1800, set: { dmg: 14, multi: 5, ap: 0.3 } },
      { name: 'Silk Ribbons', cost: 3400, set: { dmg: 20, cd: 0.35, range: 7.5 } },
      { name: 'Blade Storm', cost: 6800, set: { dmg: 36, multi: 7, burn: 15 } },
    ],
  },
  {
    id: 'mortar', name: 'Mortar Dome', cat: 'offense', tier: 'intermediate', cost: 650, price: 800, r: 1.4, kind: 'mortar',
    desc: 'A bunker that arcs heavy shells far across the map. Cannot hit nearby or flying enemies.',
    base: { dmg: 22, cd: 3.0, range: 26, minRange: 5, splash: 4, air: false },
    ups: [
      { name: 'Sandbag Walls', cost: 250, set: { dmg: 30 } },
      { name: 'Twin Tubes', cost: 450, set: { cd: 2.4, splash: 4.6 } },
      { name: 'Radar Dish', cost: 1000, set: { range: 32, dmg: 50, stun: 0.4 } },
      { name: 'Heavy Tubes', cost: 2400, set: { dmg: 70, multi: 2 } },
      { name: 'Triple Barrage', cost: 6500, set: { dmg: 110, multi: 3, burn: 30 } },
    ],
  },
  {
    id: 'volt', name: 'Volt Jelly', cat: 'offense', tier: 'intermediate', cost: 550, price: 600, r: 1.0, kind: 'chain',
    desc: 'A drifting storm jellyfish whose lightning arcs from enemy to enemy.',
    base: { dmg: 12, cd: 1.4, range: 9.5, chain: 3, chainR: 6, air: true },
    ups: [
      { name: 'Longer Tentacles', cost: 200, set: { chain: 4 } },
      { name: 'Capacitor Nodes', cost: 400, set: { dmg: 18, stun: 0.15 } },
      { name: 'Storm Bell', cost: 700, set: { cd: 1.1, range: 11 } },
      { name: 'Twin Jellies', cost: 1600, set: { dmg: 28, chain: 6 } },
      { name: 'Lightning Crown', cost: 3000, set: { dmg: 40, cd: 0.9, stun: 0.3 } },
      { name: 'Tempest Ring', cost: 6000, set: { dmg: 80, chain: 8 } },
    ],
  },
  {
    id: 'sage', name: 'Starfall Sage', cat: 'offense', tier: 'advanced', cost: 2000, price: 3000, r: 1.1, kind: 'meteor', limit: 2,
    desc: 'A floating orb-folk stargazer who calls burning meteors from the sky. Ability: Starfall.',
    base: { dmg: 80, cd: 4.5, range: 20, splash: 5, burn: 10, meteors: 1, air: false },
    ability: { id: 'starfall', name: 'Starfall', cd: 50, minLevel: 2, desc: 'Rain 8 empowered meteors along the road in range.' },
    ups: [
      { name: 'Orbiting Stars', cost: 500, set: { dmg: 120, burn: 18 } },
      { name: 'Wide Brim', cost: 1200, set: { meteors: 2 } },
      { name: 'Astral Staff', cost: 2800, set: { dmg: 180, cd: 3.6, splash: 6 } },
      { name: 'Constellations', cost: 6000, set: { dmg: 260, meteors: 3, range: 24 } },
      { name: 'Cosmic Mantle', cost: 13000, set: { dmg: 480, burn: 60, meteors: 4 } },
    ],
  },
  // ------------------------------------------------------------------ DEFENSE
  {
    id: 'frost', name: 'Frost Wisp', cat: 'defense', tier: 'starter', cost: 275, price: 0, r: 1.0, kind: 'frost',
    desc: 'A chilly crystal spirit that slows everything in range and chills it with frost pulses.',
    base: { dmg: 2, cd: 1.0, range: 7, slow: 0.7, air: true },
    ups: [
      { name: 'Frost Shards', cost: 150, set: { slow: 0.62, range: 8 } },
      { name: 'Frostbite', cost: 300, set: { dmg: 4, shatter: 1.1 } },
      { name: 'Crystal Wings', cost: 550, set: { slow: 0.55, range: 9 } },
      { name: 'Deep Freeze', cost: 900, set: { dmg: 6, freeze: 0.5 } },
      { name: 'Glacier Crown', cost: 1400, set: { slow: 0.5, range: 9.5, dmg: 10, shatter: 1.15 } },
    ],
  },
  {
    id: 'golem', name: 'Bulwark Golem', cat: 'defense', tier: 'starter', cost: 350, price: 0, r: 1.3, kind: 'slam',
    desc: 'A guardian of floating boulders that slams the ground, stunning and crushing enemies around it. Ground only.',
    base: { dmg: 12, cd: 2.4, range: 6, stun: 0.6, ap: 0.5, air: false },
    ability: { id: 'quake', name: 'Quake', cd: 40, minLevel: 3, desc: 'Stun every ground enemy within 15 for 2.5s (bosses shrug it off).' },
    ups: [
      { name: 'Boulder Shoulders', cost: 150, set: { dmg: 18, range: 6.5 } },
      { name: 'Stone Shield', cost: 275, set: { stun: 0.8, cd: 2.2 } },
      { name: 'Horned Helm', cost: 500, set: { dmg: 26 } },
      { name: 'Spiked Fists', cost: 900, set: { dmg: 36, cd: 2 } },
      { name: 'Crystal Heart', cost: 1400, set: { dmg: 50, stun: 1, range: 7.5 } },
    ],
  },
  {
    id: 'flak', name: 'Skyguard Flak', cat: 'defense', tier: 'intermediate', cost: 600, price: 800, r: 1.1, kind: 'flak', limit: 5,
    desc: 'Anti-air specialist. Deals triple damage to flying enemies, but its shells only graze ground enemies (40% damage).',
    base: { dmg: 8, cd: 0.6, range: 14, air: true, airMul: 3, groundMul: 0.4, splash: 1.5, proj: 'flak', pspd: 70 },
    ups: [
      { name: 'Spinning Radar', cost: 300, set: { dmg: 12, range: 16 } },
      { name: 'Quad Barrels', cost: 650, set: { cd: 0.45, detect: true } },
      { name: 'Missile Pods', cost: 1400, set: { dmg: 18, multi: 2 } },
      { name: 'Hardened Armor', cost: 3000, set: { dmg: 28, airMul: 4 } },
      { name: 'Targeting Laser', cost: 6200, set: { dmg: 50, multi: 3, cd: 0.35 } },
    ],
  },
  {
    id: 'eye', name: 'Watcher Eye', cat: 'defense', tier: 'intermediate', cost: 350, price: 500, r: 0.9, kind: 'eye',
    desc: 'A floating eyeball creature that reveals hidden enemies so every tower can hit them. Fires a marking laser.',
    base: { dmg: 3, cd: 0.4, range: 10, air: true, detect: true, reveal: true },
    ups: [
      { name: 'Long Lashes', cost: 200, set: { range: 12 } },
      { name: 'Marking Gaze', cost: 500, set: { dmg: 7, shatter: 1.15 } },
      { name: 'Twin Watchers', cost: 1100, set: { range: 14, cd: 0.3, multi: 2 } },
      { name: 'Third Eye', cost: 2600, set: { dmg: 16, multi: 3, shatter: 1.25 } },
    ],
  },
  {
    id: 'spike', name: 'Spike Weaver', cat: 'defense', tier: 'intermediate', cost: 450, price: 600, r: 1.0, kind: 'trap',
    desc: 'A plump spider spirit that weaves caltrop traps onto the road. Each trap hits several enemies before breaking.',
    base: { cd: 2.5, range: 8, traps: 4, trapDmg: 8, trapHits: 6, air: false },
    ups: [
      { name: 'Extra Pods', cost: 250, set: { traps: 6 } },
      { name: 'Sharpened', cost: 550, set: { trapDmg: 14, trapHits: 8 } },
      { name: 'Barbed Spikes', cost: 1100, set: { cd: 1.8, trapDmg: 22, slow: 0.8 } },
      { name: 'Mandibles', cost: 2400, set: { traps: 9, trapDmg: 38, ap: 0.5 } },
      { name: 'Golden Crown', cost: 5200, set: { trapDmg: 70, trapHits: 14, splash: 2.5 } },
    ],
  },
  {
    id: 'gravity', name: 'Gravity Monk', cat: 'defense', tier: 'advanced', cost: 1100, price: 1100, r: 1.1, kind: 'gravity', limit: 1,
    desc: 'A meditating void monk whose dark orb drags enemies backwards along the road. Ability (Lv3): Singularity.',
    base: { dmg: 10, cd: 6.5, range: 9, push: 3, multi: 8, air: true },
    ability: { id: 'singularity', name: 'Singularity', cd: 45, minLevel: 3, desc: 'Hold every enemy in range in place for 3s. Bosses are heavily slowed instead.' },
    ups: [
      { name: 'Outer Ring', cost: 400, set: { push: 4, range: 10 } },
      { name: 'Accretion Disk', cost: 900, set: { cd: 5.5, dmg: 25 } },
      { name: 'Event Spikes', cost: 2000, set: { push: 5, cd: 4.75 } },
      { name: 'Horizon Halo', cost: 4500, set: { range: 12, multi: 14, dmg: 60, cd: 4 } },
    ],
  },
  {
    id: 'hex', name: 'Hex Breaker', cat: 'defense', tier: 'intermediate', cost: 550, price: 900, r: 1.0, kind: 'hex',
    desc: 'A hooded mask spirit that shatters shields and curses armor, making enemies take more damage.',
    base: { dmg: 9, cd: 0.75, range: 11, air: true, shieldMul: 4, shatter: 1.2, strip: 0.5 },
    ups: [
      { name: 'Rune Ring', cost: 250, set: { dmg: 15, range: 12 } },
      { name: 'Deep Curse', cost: 600, set: { shatter: 1.3, shieldMul: 6 } },
      { name: 'Hex Plates', cost: 1400, set: { multi: 2, cd: 0.55, strip: 1 } },
      { name: 'All-Seeing Crown', cost: 3300, set: { dmg: 45, shatter: 1.4, multi: 4 } },
    ],
  },
  {
    id: 'thorn', name: 'Thorn Warden', cat: 'defense', tier: 'intermediate', cost: 500, price: 800, r: 1.1, kind: 'wall',
    desc: 'A bramble beast with antlers that grows a thorny wall across the road. Ground enemies must break it.',
    base: { dmg: 6, cd: 9, range: 8, wallHp: 160, walls: 1, air: false },
    ups: [
      { name: 'Leafy Crown', cost: 250, set: { wallHp: 280, dmg: 12 } },
      { name: 'Bark Armor', cost: 600, set: { wallHp: 480, cd: 7, dmg: 24 } },
      { name: 'Flower Crown', cost: 1300, set: { wallHp: 800, slow: 0.65, walls: 2 } },
      { name: 'Ancient Thorns', cost: 3000, set: { wallHp: 1400, dmg: 60, walls: 3 } },
    ],
  },
  // ------------------------------------------------------------------ SUPPORT
  {
    id: 'mill', name: 'Harvester Mill', cat: 'support', tier: 'starter', cost: 250, price: 0, r: 1.3, kind: 'income', limit: 6,
    desc: 'A windmill farm that earns cash at the end of every wave.',
    base: { income: 60 },
    ups: [
      { name: 'Extra Blades', cost: 200, set: { income: 100 } },
      { name: 'Grain Silo', cost: 450, set: { income: 170 } },
      { name: 'Coin Pile', cost: 900, set: { income: 280 } },
      { name: 'Water Wheel', cost: 1600, set: { income: 450 } },
      { name: 'Golden Harvest', cost: 2800, set: { income: 720 } },
    ],
  },
  {
    id: 'drum', name: 'War Drummer', cat: 'support', tier: 'starter', cost: 300, price: 0, r: 1.0, kind: 'buff',
    desc: 'An orb-folk drummer whose war rhythm makes nearby towers attack faster.',
    base: { range: 8, bRate: 1.08 },
    ups: [
      { name: 'Second Drum', cost: 200, set: { range: 9 } },
      { name: 'Headband', cost: 400, set: { bRate: 1.12 } },
      { name: 'Clashing Cymbals', cost: 700, set: { bRate: 1.16 } },
      { name: 'War Banner', cost: 1100, set: { bRate: 1.2, range: 9.5 } },
    ],
  },
  {
    id: 'beacon', name: 'Beacon Spire', cat: 'support', tier: 'intermediate', cost: 450, price: 500, r: 1.0, kind: 'buff',
    desc: 'A lighthouse that extends the range of nearby towers. Later grants detection.',
    base: { range: 9, bRange: 1.12 },
    ups: [
      { name: 'Taller Spire', cost: 350, set: { bRange: 1.16 } },
      { name: 'Lens Ring', cost: 700, set: { bDetect: true, range: 10 } },
      { name: 'Prism Lamps', cost: 1400, set: { bRange: 1.22 } },
      { name: 'Sky Beam', cost: 2600, set: { bRange: 1.3, range: 12, bDmg: 1.05 } },
    ],
  },
  {
    id: 'commander', name: 'Commander', cat: 'support', tier: 'advanced', cost: 1000, price: 1200, r: 1.0, kind: 'buff', limit: 3,
    desc: 'An orb-folk officer who boosts damage of nearby towers. Ability: Rally makes every tower fire faster for a while.',
    base: { range: 10, bDmg: 1.1, rally: 1.5, rallyT: 8 },
    ability: { id: 'rally', name: 'Rally', cd: 50, minLevel: 1, desc: 'Every tower on the map attacks much faster for a few seconds.' },
    ups: [
      { name: 'Epaulettes', cost: 400, set: {} },
      { name: 'Battle Standard', cost: 1000, set: { bDmg: 1.15 } },
      { name: 'Plumed Hat', cost: 2200, set: { range: 13, rallyT: 10 } },
      { name: 'Golden Armor', cost: 4000, set: { bDmg: 1.2, abilityCd: 40 } },
      { name: 'Grand Marshal', cost: 7000, set: { bDmg: 1.28, rally: 1.75 } },
    ],
  },
  {
    id: 'vault', name: 'Shape Vault', cat: 'support', cost: 600, price: 1500, r: 1.3, kind: 'interest', limit: 2,
    archived: 'Outshined by Harvester Mill: interest only pays off if you leave thousands unspent.',
    desc: 'A bank that pays interest on your unspent cash at the end of each wave.',
    base: { interest: 0.05, cap: 150 },
    ups: [
      { name: 'Coin Stacks', cost: 500, set: { interest: 0.06, cap: 300 } },
      { name: 'Golden Dome', cost: 1100, set: { interest: 0.07, cap: 550 } },
      { name: 'Floating Gem', cost: 2200, set: { interest: 0.08, cap: 900 } },
      { name: 'Treasure Hall', cost: 4000, set: { interest: 0.1, cap: 1500 } },
    ],
  },
  {
    id: 'forge', name: 'Forge Smith', cat: 'support', tier: 'intermediate', cost: 500, price: 750, r: 1.1, kind: 'buff',
    desc: 'An orb-folk blacksmith who makes upgrades for nearby towers cheaper, and later sharpens them.',
    base: { range: 8, discount: 0.1 },
    ups: [
      { name: 'Leather Apron', cost: 350, set: { discount: 0.14 } },
      { name: 'Master Anvil', cost: 750, set: { bDmg: 1.06, range: 9 } },
      { name: 'Roaring Furnace', cost: 1400, set: { discount: 0.18 } },
      { name: 'Golden Hammer', cost: 2600, set: { discount: 0.22, bDmg: 1.1 } },
    ],
  },
  {
    id: 'mender', name: 'Mender Lantern', cat: 'support', tier: 'intermediate', cost: 500, price: 1000, r: 0.9, kind: 'heal', limit: 2,
    desc: 'Restores Core health every wave and shortens stuns on nearby towers.',
    base: { range: 9, heal: 2, cleanse: 0.4 },
    ups: [
      { name: 'Lantern Cluster', cost: 400, set: { heal: 3 } },
      { name: 'Heart Crystal', cost: 850, set: { cleanse: 0.7, range: 10 } },
      { name: 'Firefly Swarm', cost: 1600, set: { heal: 5 } },
      { name: 'Halo Wings', cost: 3000, set: { heal: 8, cleanse: 1 } },
    ],
  },
  {
    id: 'clover', name: 'Clover Idol', cat: 'support', cost: 350, price: 600, r: 0.9, kind: 'bounty',
    archived: 'Outshined by Harvester Mill: bonus cash per kill takes 30+ waves to pay for itself.',
    desc: 'A lucky idol. Enemies defeated near it drop bonus cash for its owner.',
    base: { range: 9, bounty: 1 },
    ups: [
      { name: 'Horseshoe', cost: 300, set: { bounty: 2 } },
      { name: 'Gilded Rim', cost: 700, set: { bounty: 3, range: 10 } },
      { name: 'Coin Orbit', cost: 1400, set: { bounty: 5 } },
      { name: 'Rainbow Arc', cost: 2600, set: { bounty: 8, range: 12, lucky: 0.05 } },
    ],
  },
];

// 1.3: sixteen new offense/defense towers live in their own file.
TOWERS.push(...TOWERS_V13);

// Global damage tuning (keeps the per-tower numbers above readable while matching enemy HP scale).
const DMG_SCALE = 2.5;
for (const t of TOWERS) {
  const scale = (o) => {
    for (const k of ['dmg', 'trapDmg', 'burn']) if (typeof o[k] === 'number') o[k] = +(o[k] * DMG_SCALE).toFixed(2);
  };
  scale(t.base);
  for (const u of t.ups) scale(u.set);
}

export const STARTERS = ['pellet', 'cannon', 'frost', 'golem', 'mill', 'drum'];
export const TOWER_MAP = Object.fromEntries(TOWERS.map((t) => [t.id, t]));

// Archived towers (1.4) stay in the data so owners keep them, but can't be bought, equipped or placed.
export const isPlayable = (id) => !!TOWER_MAP[id] && !TOWER_MAP[id].archived;

// What a loadout can't handle at any upgrade level: flying and/or hidden enemies.
export function loadoutGaps(ids) {
  const defs = ids.map((id) => TOWER_MAP[id]).filter(Boolean);
  const any = (fn) => defs.some((d) => { for (let l = 0; l <= d.ups.length; l++) if (fn(towerStats(d, l), d)) return true; return false; });
  const attacks = (d) => !['income', 'buff', 'interest', 'heal', 'bounty'].includes(d.kind);
  const out = [];
  if (!any((s, d) => attacks(d) && s.air)) out.push('No tower in this loadout can hit flying enemies.');
  if (!any((s) => s.detect || s.bDetect || s.reveal)) out.push('No tower in this loadout can detect hidden enemies.');
  return out;
}

// Which model look a level shows. Towers whose level count was reshaped in 1.3.5 map onto their original visuals.
export function visLevel(def, level) {
  return def && def.vis ? def.vis[Math.min(level, def.vis.length - 1)] : level;
}

export function towerStats(def, level) {
  const s = { ...def.base };
  for (let i = 0; i < level && i < def.ups.length; i++) Object.assign(s, def.ups[i].set);
  return s;
}

export function totalInvested(def, level) {
  let c = def.cost;
  for (let i = 0; i < level; i++) c += def.ups[i].cost;
  return c;
}

const LABELS = {
  dmg: 'Damage', cd: 'Cooldown', range: 'Range', splash: 'Splash', multi: 'Targets', pierce: 'Pierce', chain: 'Chains',
  slow: 'Slow', stun: 'Stun', burn: 'Burn', ap: 'Armor Pierce', airMul: 'Vs Air', ramp: 'Max Ramp', meteors: 'Meteors',
  traps: 'Max Traps', trapDmg: 'Trap Damage', trapHits: 'Trap Hits', push: 'Pull', wallHp: 'Wall HP', walls: 'Walls',
  income: 'Income/Wave', interest: 'Interest', cap: 'Interest Cap', bRate: 'Fire Rate Buff', bDmg: 'Damage Buff',
  bRange: 'Range Buff', discount: 'Upgrade Discount', heal: 'Heal/Wave', cleanse: 'Stun Cleanse', bounty: 'Bounty/Kill',
  shatter: 'Damage Taken', shieldMul: 'Vs Shields', freeze: 'Freeze', strip: 'Armor Strip', rally: 'Rally Speed',
  rallyT: 'Rally Duration', abilityCd: 'Ability Cooldown', lucky: 'Lucky Chance',
  spin: 'Max Spin-up', spinT: 'Spin-up Time', arc: 'Arc', bounces: 'Ricochets', bounceR: 'Ricochet Range', width: 'Beam Width',
  crit: 'Crit Chance', hiddenMul: 'Vs Hidden', strikes: 'Bolts', stunCh: 'Stun Chance', pin: 'Pin', bigMul: 'Vs Big Foes',
  slowDur: 'Slow Duration', hold: 'Hold', groundMul: 'Vs Ground',
};

export function fmtStat(k, v) {
  if (v === true) return 'Yes';
  if (k === 'cd') return v + 's';
  if (k === 'slow') return Math.round((1 - v) * 100) + '%';
  if (['ap', 'interest', 'discount', 'cleanse', 'strip', 'lucky'].includes(k)) return Math.round(v * 100) + '%';
  if (['bRate', 'bDmg', 'bRange', 'shatter', 'rally'].includes(k)) return '+' + Math.round((v - 1) * 100) + '%';
  if (['airMul', 'shieldMul', 'ramp', 'groundMul', 'bigMul', 'hiddenMul'].includes(k)) return 'x' + v;
  if (k === 'income' || k === 'cap' || k === 'bounty') return '$' + v;
  if (['stun', 'freeze', 'rallyT', 'abilityCd'].includes(k)) return v + 's';
  return String(v);
}

export function statLabel(k) {
  return LABELS[k] || k;
}

const SPECIAL = { detect: 'Detects hidden enemies', bDetect: 'Grants detection to nearby towers', air: 'Can hit flying', reveal: 'Reveals hidden enemies to all towers' };

// Human readable change list for an upgrade.
export function upgradeChanges(def, level) {
  const a = towerStats(def, level), b = towerStats(def, level + 1);
  const out = [];
  for (const k of Object.keys(b)) {
    if (a[k] === b[k] || ['proj', 'pspd', 'rampT', 'minRange', 'chainR'].includes(k)) continue;
    if (typeof b[k] === 'boolean') {
      if (b[k] && SPECIAL[k]) out.push(SPECIAL[k]);
      continue;
    }
    if (a[k] === undefined) out.push(`${statLabel(k)}: ${fmtStat(k, b[k])}`);
    else out.push(`${statLabel(k)}: ${fmtStat(k, a[k])} → ${fmtStat(k, b[k])}`);
  }
  if (def.ability && def.ability.minLevel === level + 1) out.push(`Unlocks ability: ${def.ability.name}`);
  if (!out.length) out.push('Visual upgrade & ability boost');
  return out;
}

// Headline stats displayed on tower cards
export function keyStats(def, level) {
  const s = towerStats(def, level);
  const keys = ['dmg', 'cd', 'range', 'splash', 'multi', 'pierce', 'chain', 'slow', 'stun', 'income', 'bRate', 'bDmg', 'bRange', 'discount', 'heal', 'bounty', 'interest', 'trapDmg', 'push', 'wallHp'];
  return keys.filter((k) => s[k] !== undefined).map((k) => [statLabel(k), fmtStat(k, s[k])]);
}

// Damage per second ONE enemy takes from this tower (what the UI shows). Extra targets, splash, bounces,
// pierce and so on are described by dpsNote() instead of being added in. `buff` = { dmg, rate } multipliers.
const BURNS = ['splash', 'mortar', 'meteor', 'melee', 'cone', 'potion', 'kunai', 'sweep'];
export function towerDps(def, level, buff) {
  const s = towerStats(def, level);
  const bd = buff ? buff.dmg || 1 : 1, br = buff ? buff.rate || 1 : 1;
  const cd = s.cd || 1;
  let hit;
  switch (def.kind) {
    case 'trap': case 'tar':
      // an enemy standing on a trap is hit every 0.3s
      return s.trapDmg ? (s.trapDmg * bd) / 0.3 : null;
    case 'wall':
      // enemies held at a wall are bitten every 0.5s
      return s.dmg ? (s.dmg * bd) / 0.5 : null;
    case 'spinup': hit = (s.dmg || 0) * (s.spin || 1); break; // at full spin
    case 'arrow': hit = (s.dmg || 0) * (1 + 2 * (s.crit || 0)); break; // crits averaged in
    case 'income': case 'buff': case 'interest': case 'heal': case 'bounty': return null;
    default: hit = s.dmg || 0;
  }
  if (!hit) return null;
  let dps = (hit * bd * br) / cd;
  if (s.burn && BURNS.includes(def.kind)) dps += s.burn * bd;
  return dps;
}

// A few words on what the single-target DPS leaves out.
export function dpsNote(def, level) {
  const s = towerStats(def, level), n = [];
  const multi = s.multi || 1;
  switch (def.kind) {
    case 'melee': n.push(`hits up to ${multi} nearby`); break;
    case 'meteor': n.push(`${s.meteors || 1} meteor${(s.meteors || 1) > 1 ? 's' : ''}`, 'splash'); break;
    case 'chain': n.push(`chains to ${s.chain} more`); break;
    case 'ricochet': n.push(`bounces ${s.bounces} times`); if (multi > 1) n.push(`${multi} saws`); break;
    case 'trap': case 'tar': n.push('while on a trap', `${s.trapHits} hits per trap`); if (s.splash) n.push('splash'); break;
    case 'wall': n.push('to enemies stopped at a wall'); break;
    case 'beam': n.push(`ramps up to x${s.ramp} when locked on`); if (multi > 1) n.push(`${multi} beams`); break;
    case 'spinup': n.push('at full spin'); if (multi > 1) n.push(`${multi} targets`); break;
    case 'strike': n.push(`${s.strikes || 1} bolt${(s.strikes || 1) > 1 ? 's' : ''}`, 'splash'); break;
    case 'frost': case 'slam': case 'pulse': n.push('hits everything in range'); break;
    case 'gravity': n.push(`hits up to ${multi}`); break;
    case 'cone': n.push('hits everything in its flame cone'); break;
    case 'cleave': n.push('hits everything in front'); break;
    case 'sweep': n.push('burns everything along the beam'); break;
    case 'arrow': case 'harpoon': case 'rail': if (s.pierce > 1) n.push(`pierces ${s.pierce}`); if (multi > 1) n.push(`${multi} shots`); break;
    default: if (multi > 1) n.push(`${multi} targets`);
  }
  if (s.splash && !n.includes('splash') && ['splash', 'mortar', 'flak', 'missile', 'charge', 'cryo', 'potion'].includes(def.kind)) n.push('splash');
  if (s.airMul && s.airMul !== 1) n.push(`x${s.airMul} vs flying`);
  if (s.groundMul) n.push(`x${s.groundMul} vs ground`);
  if (s.hiddenMul) n.push(`x${s.hiddenMul} vs hidden`);
  if (s.bigMul) n.push(`x${s.bigMul} vs big foes`);
  return n.join(' · ');
}

// Total damage per second across every target a tower can hit at once (balance tools only, never shown in game).
export function towerDpsTotal(def, level, buff) {
  const s = towerStats(def, level);
  const one = towerDps(def, level, buff);
  if (one === null) return null;
  const burn = s.burn && BURNS.includes(def.kind) ? s.burn * (buff ? buff.dmg || 1 : 1) : 0;
  const base = one - burn;
  let k = s.multi || 1;
  switch (def.kind) {
    case 'meteor': k = s.meteors || 1; break;
    case 'strike': k = s.strikes || 1; break;
    case 'chain': k = 0; for (let i = 0; i <= (s.chain || 0); i++) k += Math.pow(0.88, i); break;
    case 'ricochet': { let b = 0; for (let i = 0; i <= (s.bounces || 0); i++) b += Math.pow(0.9, i); k *= b; break; }
    case 'trap': case 'tar': return ((s.trapDmg || 0) * (s.trapHits || 1)) / (s.cd || 1);
    case 'splash': case 'rail': case 'frost': case 'slam': case 'gravity': case 'charge': case 'sweep': case 'harpoon': case 'cone': case 'pulse': case 'cleave': case 'wall': k = 1; break;
  }
  return base * k + burn;
}

const NON_ATTACK = ['income', 'buff', 'interest', 'heal', 'bounty'];

// What a tower can see and hit at a given level. `buffDetect` = detection granted by a nearby tower.
export function towerDetection(def, level, buffDetect = false) {
  const s = towerStats(def, level);
  const attacks = !NON_ATTACK.includes(def.kind);
  return {
    attacks,
    ground: attacks,
    air: attacks && !!s.air,
    hidden: attacks && !!(s.detect || buffDetect),
    hiddenOwn: !!s.detect,
    grants: !!s.bDetect,
    reveals: !!s.reveal,
  };
}

// Detection abilities the next upgrade adds (empty when nothing changes).
export function detectionGains(def, level) {
  if (level >= def.ups.length) return [];
  const a = towerDetection(def, level), b = towerDetection(def, level + 1);
  const out = [];
  if (b.air && !a.air) out.push('Flying');
  if (b.hiddenOwn && !a.hiddenOwn) out.push('Hidden');
  if (b.grants && !a.grants) out.push('Grants Hidden to nearby towers');
  if (b.reveals && !a.reveals) out.push('Reveals hidden enemies');
  return out;
}

// Next level at which a detection is first gained (for "unlocks at Lv X" hints).
export function detectionUnlocks(def, level) {
  const out = [];
  const now = towerDetection(def, level);
  for (const [key, label] of [['air', 'Flying'], ['hiddenOwn', 'Hidden'], ['grants', 'Grants Hidden'], ['reveals', 'Reveals']]) {
    if (now[key]) continue;
    for (let L = level + 1; L <= def.ups.length; L++) {
      if (towerDetection(def, L)[key]) { out.push({ label, level: L }); break; }
    }
  }
  return out;
}
