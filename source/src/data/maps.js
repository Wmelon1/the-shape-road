// The 10 grassland maps (1.5 adds 20 more from maps_v15.js). Coordinates are world X/Z. Play area is roughly x:[-46,46] z:[-31,31].
// Each path is a list of control points from the spawn to the Shape Core.

import { MAPS_V15 } from './maps_v15.js';

export const BOUNDS = { minX: -46, maxX: 46, minZ: -31, maxZ: 31 };
export const PATH_HALF = 1.75;

export const MAPS = [
  {
    id: 'meadow',
    name: 'Verdant Meadow',
    desc: 'A gentle, winding road through soft spring fields. Perfect for learning the ropes.',
    sky: 'day',
    tier: 3,
    paths: [
      [[-50, -18], [-30, -18], [-19, -9], [-22, 6], [-10, 17], [6, 15], [11, 2], [5, -13], [19, -21], [32, -12], [31, 4], [38, 14]],
    ],
    ponds: [{ x: 22, z: 20, rx: 6, rz: 4 }],
    rivers: [],
    features: ['fences', 'rocks'],
    treeDensity: 1,
  },
  {
    id: 'twinbrook',
    name: 'Twin Brook',
    desc: 'Two roads cut across a babbling brook and join before the Core. Watch both flanks.',
    sky: 'day',
    tier: 4,
    paths: [
      [[-50, -23], [-31, -23], [-24, -12], [-11, -11], [1, -3], [14, 0], [26, 2], [37, 0]],
      [[-50, 23], [-31, 23], [-23, 12], [-9, 12], [2, 5], [14, 0], [26, 2], [37, 0]],
    ],
    ponds: [],
    rivers: [{ w: 2.6, pts: [[-50, 0.5], [-36, 1.5], [-26, -1], [-16, 0.5], [-9, 0]] }],
    features: ['bridges', 'rocks', 'reeds'],
    treeDensity: 1,
  },
  {
    id: 'windmill',
    name: 'Windmill Hollow',
    desc: 'A tight zig-zag valley overlooked by an old windmill. Splash damage shines here.',
    sky: 'golden',
    tier: 3,
    paths: [
      [[-50, 0], [-35, 0], [-31, -19], [-19, -22], [-14, 17], [-2, 20], [2, -18], [14, -21], [18, 16], [30, 19], [33, 2], [40, 0]],
    ],
    ponds: [],
    rivers: [],
    features: ['windmill', 'fences', 'hay'],
    treeDensity: 0.8,
  },
  {
    id: 'cloverloop',
    name: 'Clover Loop',
    desc: 'The road curls around a clover-covered hill before ending in the very middle.',
    sky: 'day',
    tier: 2,
    paths: [
      [[-50, 11], [-31, 11], [-22, 21], [0, 25], [20, 19], [27, 1], [19, -18], [0, -23], [-18, -17], [-21, 0], [-11, 9], [2, 7], [6, -2]],
    ],
    ponds: [{ x: 34, z: -22, rx: 5, rz: 3.5 }],
    rivers: [],
    features: ['clovers', 'rocks'],
    treeDensity: 1,
  },
  {
    id: 'petal',
    name: 'Petal Crossing',
    desc: 'Two flower-lined roads cross in an X. Towers in the middle cover both.',
    sky: 'morning',
    tier: 5,
    paths: [
      [[-50, -22], [-30, -21], [-16, -9], [0, 6], [14, 14], [27, 10], [36, 2], [40, 0]],
      [[-50, 22], [-30, 21], [-16, 9], [0, -6], [14, -14], [27, -10], [36, -2], [40, 0]],
    ],
    ponds: [],
    rivers: [],
    features: ['flowerfields', 'fences'],
    treeDensity: 0.9,
  },
  {
    id: 'lakeside',
    name: 'Lakeside Bend',
    desc: 'The road wraps a bright blue lake. Long range towers on the shore reach far.',
    sky: 'day',
    tier: 4,
    paths: [
      [[-50, -20], [-26, -21], [-6, -19], [14, -18], [27, -8], [28, 7], [16, 18], [-4, 20], [-22, 17], [-35, 12]],
    ],
    ponds: [{ x: 1, z: 0, rx: 15, rz: 9 }],
    rivers: [],
    features: ['dock', 'reeds', 'rocks'],
    treeDensity: 1,
  },
  {
    id: 'spiral',
    name: 'Hilltop Spiral',
    desc: 'A long spiral road climbs to the hilltop Core. Enemies stay in range for ages.',
    sky: 'day',
    tier: 1,
    paths: [
      [[-50, -25], [-20, -26], [10, -25], [31, -19], [37, 0], [31, 19], [8, 25], [-18, 23], [-31, 11], [-29, -8], [-13, -15], [8, -13], [19, 0], [11, 11], [-6, 11], [-11, 1], [-3, -3]],
    ],
    ponds: [],
    rivers: [],
    features: ['rocks', 'stones'],
    treeDensity: 0.7,
  },
  {
    id: 'foxglove',
    name: 'Foxglove Fork',
    desc: 'Two roads merge into one long stretch. Defend the fork or the final run.',
    sky: 'golden',
    tier: 2,
    paths: [
      [[-50, -21], [-31, -15], [-21, -3], [-7, 0], [8, -7], [18, -19], [30, -17], [35, 0], [27, 12], [37, 21], [44, 21]],
      [[-50, 21], [-31, 15], [-21, 3], [-7, 0], [8, -7], [18, -19], [30, -17], [35, 0], [27, 12], [37, 21], [44, 21]],
    ],
    ponds: [{ x: 8, z: 18, rx: 5, rz: 4 }],
    rivers: [],
    features: ['foxgloves', 'fences', 'rocks'],
    treeDensity: 1,
  },
  {
    id: 'ridge',
    name: 'Sunpetal Ridge',
    desc: 'A huge serpentine road across sunflower terraces. Lots of time, lots of enemies.',
    sky: 'golden',
    tier: 1,
    paths: [
      [[-50, -22], [30, -22], [39, -14], [30, -6], [-30, -6], [-39, 2], [-30, 10], [30, 10], [39, 18], [30, 25], [-8, 25]],
    ],
    ponds: [],
    rivers: [],
    features: ['sunflowers', 'hay'],
    treeDensity: 0.7,
  },
  {
    id: 'grove',
    name: 'Old Grove Gauntlet',
    desc: 'Enemies pour in from both sides of an ancient grove straight at the central Core.',
    sky: 'morning',
    tier: 5,
    paths: [
      [[-50, -10], [-35, -16], [-24, -4], [-30, 10], [-18, 19], [-8, 7], [0, 0]],
      [[50, 10], [35, 16], [24, 4], [30, -10], [18, -19], [8, -7], [0, 0]],
    ],
    ponds: [{ x: -2, z: 22, rx: 5, rz: 3 }, { x: 2, z: -22, rx: 5, rz: 3 }],
    rivers: [],
    features: ['bigtree', 'stones', 'rocks'],
    treeDensity: 1.3,
  },
];

MAPS.push(...MAPS_V15);

export const SKIES = {
  day: { zenith: 0x2f86e6, horizon: 0xbfe8ff, sun: 0xfff2d8, sunI: 2.7, hemiSky: 0xbfe0ff, hemiGround: 0x5e8a3a, hemiI: 1.25, sunDir: [0.45, 0.8, 0.35], fog: 0xc9ecff, grade: 1.0 },
  golden: { zenith: 0x3a7fd8, horizon: 0xffe2b5, sun: 0xffd9a0, sunI: 2.6, hemiSky: 0xc8dcff, hemiGround: 0x6b8a3a, hemiI: 1.2, sunDir: [-0.6, 0.55, 0.4], fog: 0xf5e4cc, grade: 1.04 },
  morning: { zenith: 0x3d93ea, horizon: 0xd8f1ff, sun: 0xfff6e8, sunI: 2.6, hemiSky: 0xc6e6ff, hemiGround: 0x5a8c44, hemiI: 1.3, sunDir: [0.6, 0.62, -0.3], fog: 0xd6efff, grade: 0.98 },
  // 1.5 Magma Wastes
  ember: { zenith: 0x3a1418, horizon: 0xff8a4a, sun: 0xffe0c8, sunI: 2.5, hemiSky: 0xd8c4bc, hemiGround: 0x3a3030, hemiI: 1.15, sunDir: [-0.5, 0.55, 0.45], fog: 0xd8704a, grade: 1.0 },
  inferno: { zenith: 0x240a0c, horizon: 0xe0441a, sun: 0xffd2b0, sunI: 2.4, hemiSky: 0xd0b4a8, hemiGround: 0x382c2a, hemiI: 1.1, sunDir: [0.4, 0.5, 0.5], fog: 0xb8401e, grade: 1.02 },
  ashdusk: { zenith: 0x2e2a34, horizon: 0xc46a4a, sun: 0xffe4d0, sunI: 2.5, hemiSky: 0xccc0c4, hemiGround: 0x34302e, hemiI: 1.2, sunDir: [0.6, 0.6, -0.2], fog: 0x9a6250, grade: 0.98 },
  // 1.5 Clockwork Works
  brass: { zenith: 0x4a5a72, horizon: 0xf2cc92, sun: 0xfff0dc, sunI: 2.6, hemiSky: 0xdcd8d0, hemiGround: 0x5a5a5a, hemiI: 1.25, sunDir: [-0.55, 0.6, 0.4], fog: 0xd8c8a8, grade: 1.02 },
  smog: { zenith: 0x5e6470, horizon: 0xcfc6b2, sun: 0xfff0d8, sunI: 2.4, hemiSky: 0xd8d4c8, hemiGround: 0x55585e, hemiI: 1.3, sunDir: [0.5, 0.75, 0.3], fog: 0xbab4a4, grade: 0.97 },
  foundry: { zenith: 0x232a3e, horizon: 0xe8924a, sun: 0xffe2c4, sunI: 2.4, hemiSky: 0xc8c4c4, hemiGround: 0x3a3c44, hemiI: 1.2, sunDir: [0.55, 0.5, 0.5], fog: 0xa87452, grade: 1.0 },
};

export function getMap(id) {
  return MAPS.find((m) => m.id === id) || MAPS[0];
}
