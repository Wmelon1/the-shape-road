// 1.5: ten Magma Wastes maps and ten Clockwork Works maps. Same format as maps.js plus `theme`.
// Liquids (ponds / rivers) are molten lava or glowing coolant; roads crossing them become railed causeways.
// Roads may end at different places: every distinct road end gets its own Shape Core (shared lives).

export const MAPS_V15 = [
  // ================================================================== MAGMA WASTES
  {
    id: 'cinder', theme: 'lava', name: 'Cinder Steps', sky: 'ember', tier: 2,
    desc: 'A switchback trail down cooling basalt terraces, lit by braziers and geysers.',
    paths: [
      [[-50, -24], [-36, -24], [-30, -12], [-38, 0], [-32, 14], [-18, 20], [-12, 8], [-2, -4], [4, -20], [18, -22], [26, -10], [18, 4], [24, 18], [38, 20], [40, 6]],
    ],
    ponds: [{ x: -20, z: -12, rx: 6, rz: 4 }, { x: 8, z: 14, rx: 5, rz: 4 }],
    rivers: [{ w: 2.6, pts: [[30, -40], [34, -22], [42, -10], [60, -4]] }],
    features: ['obsidian', 'braziers', 'geysers'],
    treeDensity: 1,
  },
  {
    id: 'ashfall', theme: 'lava', name: 'Ashfall Crossing', sky: 'ashdusk', tier: 4,
    desc: 'Two roads ford a river of magma on obsidian causeways and meet before the Core.',
    paths: [
      [[-50, -24], [-36, -24], [-28, -14], [-34, -4], [-22, 0], [-10, -6], [0, -14], [12, -12], [20, -4], [28, 2], [40, 2]],
      [[-50, 24], [-38, 24], [-30, 16], [-16, 22], [-6, 14], [2, 22], [14, 18], [18, 8], [28, 2], [40, 2]],
    ],
    ponds: [],
    rivers: [{ w: 3, pts: [[-6, -45], [-4, -26], [-12, -10], [-4, 4], [4, 18], [2, 45]] }],
    features: ['braziers', 'obsidian', 'pillars'],
    treeDensity: 1,
  },
  {
    id: 'moltenfork', theme: 'lava', name: 'Molten Fork', sky: 'inferno', tier: 3,
    desc: 'One gate, two exits. The road splits around a bubbling pool, and the horde splits with it.',
    paths: [
      [[-50, 0], [-36, 0], [-24, 2], [-14, -6], [-16, -18], [-4, -24], [10, -18], [14, -6], [28, -10], [38, -20]],
      [[-50, 0], [-36, 0], [-24, 2], [-14, 10], [-16, 22], [-2, 26], [10, 18], [14, 6], [28, 10], [38, 20]],
    ],
    ponds: [{ x: 18, z: 0, rx: 5, rz: 3 }, { x: -32, z: -18, rx: 6, rz: 4 }, { x: -32, z: 18, rx: 6, rz: 4 }],
    rivers: [],
    features: ['geysers', 'pillars', 'volcano'],
    treeDensity: 1,
  },
  {
    id: 'obsidianspiral', theme: 'lava', name: 'Obsidian Spiral', sky: 'ember', tier: 2,
    desc: 'A long glassy spiral down into a smouldering caldera. Enemies stay in range for ages.',
    paths: [
      [[-50, -26], [-30, -26], [-4, -27], [24, -26], [38, -16], [40, 4], [34, 20], [14, 26], [-12, 26], [-32, 20], [-38, 4], [-32, -12], [-14, -16], [8, -16], [24, -8], [26, 6], [14, 14], [-6, 14], [-20, 6], [-16, -4], [-4, -4], [4, 2]],
    ],
    ponds: [{ x: -42, z: 28, rx: 4, rz: 3 }, { x: 44, z: -28, rx: 4, rz: 3 }],
    rivers: [],
    features: ['obsidian', 'braziers'],
    treeDensity: 1,
  },
  {
    id: 'emberbasin', theme: 'lava', name: 'Ember Basin', sky: 'inferno', tier: 4,
    desc: 'Three roads pour down into a scorched basin, all converging on one Core.',
    paths: [
      [[-50, -26], [-34, -26], [-22, -20], [-10, -24], [2, -16], [14, -14], [24, -6], [34, 0]],
      [[-50, 0], [-36, 0], [-28, 6], [-16, 2], [-4, 7], [8, 3], [20, 2], [34, 0]],
      [[-50, 26], [-34, 26], [-22, 20], [-10, 24], [2, 17], [14, 14], [24, 6], [34, 0]],
    ],
    ponds: [],
    rivers: [{ w: 2.2, pts: [[-62, -13], [-40, -13], [-24, -12], [-14, -13]] }, { w: 2.2, pts: [[-62, 13], [-40, 14], [-24, 13], [-14, 14]] }],
    features: ['geysers', 'braziers', 'obsidian'],
    treeDensity: 1,
  },
  {
    id: 'twincalderas', theme: 'lava', name: 'Twin Calderas', sky: 'ashdusk', tier: 3,
    desc: 'Two roads cross between twin calderas, each racing to its own Core on the far side.',
    paths: [
      [[-50, -20], [-36, -20], [-26, -10], [-30, 2], [-18, 10], [-4, 4], [6, -6], [18, -4], [26, 8], [36, 18]],
      [[50, -22], [38, -22], [28, -14], [14, -18], [2, -12], [-8, -14], [-14, -2], [-8, 14], [-20, 22], [-36, 20]],
    ],
    ponds: [{ x: 14, z: 8, rx: 4, rz: 3 }, { x: -20, z: -4, rx: 3.5, rz: 3 }, { x: 22, z: 24, rx: 5, rz: 3 }, { x: -26, z: -24, rx: 5, rz: 3 }],
    rivers: [],
    features: ['volcano', 'pillars', 'braziers'],
    treeDensity: 1,
  },
  {
    id: 'lavafall', theme: 'lava', name: 'Lavafall Gorge', sky: 'ember', tier: 1,
    desc: 'A molten river cuts the gorge in two. The road crosses it again and again.',
    paths: [
      [[-50, -24], [-36, -24], [-32, -10], [-34, 12], [-22, 22], [-12, 12], [-14, -12], [-2, -22], [10, -14], [8, 12], [18, 22], [30, 14], [28, -12], [38, -20], [42, -6]],
    ],
    ponds: [],
    rivers: [{ w: 4, pts: [[-66, 0], [-40, 2], [-20, -2], [0, 2], [20, -2], [40, 2], [66, 0]] }],
    features: ['geysers', 'obsidian'],
    treeDensity: 1,
  },
  {
    id: 'dragonsrest', theme: 'lava', name: "Dragon's Rest", sky: 'ashdusk', tier: 4,
    desc: 'Two roads curl around the bones of something enormous before meeting at the Core.',
    paths: [
      [[-50, -20], [-34, -20], [-22, -14], [-10, -18], [4, -14], [18, -18], [28, -10], [32, 4], [36, 16]],
      [[-50, 20], [-36, 20], [-26, 12], [-14, 16], [-2, 12], [10, 16], [20, 24], [30, 22], [36, 16]],
    ],
    ponds: [{ x: -30, z: 0, rx: 5, rz: 3.5 }, { x: 40, z: -26, rx: 4, rz: 3 }],
    rivers: [],
    features: ['skeleton', 'braziers', 'pillars'],
    treeDensity: 1,
  },
  {
    id: 'sulfurtriad', theme: 'lava', name: 'Sulfur Triad', sky: 'inferno', tier: 3,
    desc: 'Three roads braid through one blazing crossroads and split to three Cores. Nowhere is safe.',
    paths: [
      [[-50, -24], [-36, -24], [-24, -18], [-12, -6], [0, 4], [12, 14], [24, 20], [36, 22]],
      [[-50, 0], [-36, 0], [-26, 2], [-16, 0], [-4, -2], [10, 2], [22, -2], [36, 0]],
      [[-50, 24], [-36, 24], [-24, 18], [-12, 6], [0, -4], [12, -14], [24, -20], [36, -22]],
    ],
    ponds: [{ x: -34, z: -12, rx: 5, rz: 3.5 }, { x: -34, z: 12, rx: 5, rz: 3.5 }],
    rivers: [],
    features: ['geysers', 'obsidian', 'braziers'],
    treeDensity: 1,
  },
  {
    id: 'volcanoheart', theme: 'lava', name: 'Heart of the Volcano', sky: 'inferno', tier: 5, hpMul: 0.6,
    desc: 'Two roads storm the rim and climb to the summit Core while a third spirals into the crater. Two Cores to hold.',
    paths: [
      [[-50, -22], [-36, -22], [-28, -12], [-18, -18], [-6, -26], [8, -22], [20, -14], [30, -8], [38, -4], [42, -14], [36, -23], [26, -26]],
      [[-50, 22], [-36, 22], [-26, 14], [-16, 20], [-4, 26], [10, 24], [22, 14], [30, 4], [38, -4], [42, -14], [36, -23], [26, -26]],
      [[2, -36], [2, -26], [-8, -14], [-20, -4], [-10, 6], [2, 0], [6, 10], [18, 4], [14, -4]],
    ],
    ponds: [{ x: -36, z: 0, rx: 5, rz: 4 }],
    rivers: [],
    features: ['volcano', 'geysers', 'obsidian'],
    treeDensity: 1,
  },

  // ================================================================== CLOCKWORK WORKS
  {
    id: 'gearwork', theme: 'clockwork', name: 'Gearwork Gallery', sky: 'brass', tier: 2,
    desc: 'A serpentine catwalk weaving between giant turning gears.',
    paths: [
      [[-50, -24], [-40, -24], [-36, -10], [-38, 8], [-30, 22], [-20, 10], [-22, -10], [-14, -22], [-4, -12], [-6, 8], [2, 22], [12, 10], [10, -10], [18, -22], [28, -12], [26, 8], [34, 20], [40, 8]],
    ],
    ponds: [],
    rivers: [],
    features: ['gears', 'pipes', 'vents', 'smokestacks'],
    treeDensity: 1,
  },
  {
    id: 'steamjunction', theme: 'clockwork', name: 'Steamworks Junction', sky: 'smog', tier: 1,
    desc: 'Two freight lines either side of a coolant canal merge at the junction before the Core.',
    paths: [
      [[-50, -22], [-36, -22], [-28, -14], [-16, -20], [-4, -12], [8, -18], [18, -10], [24, 0], [34, -2], [40, 8]],
      [[-50, 22], [-36, 22], [-28, 12], [-16, 18], [-6, 8], [4, 14], [14, 6], [24, 0], [34, -2], [40, 8]],
    ],
    ponds: [],
    rivers: [{ w: 2.6, pts: [[-66, 0], [-40, 0], [-22, 0], [-12, -1], [-2, 1]] }],
    features: ['pipes', 'vents', 'tanks', 'gears'],
    treeDensity: 1,
  },
  {
    id: 'conveyorloop', theme: 'clockwork', name: 'Conveyor Loop', sky: 'brass', tier: 1,
    desc: 'The line loops back over itself around the great clock before heading for the Core.',
    paths: [
      [[-50, -10], [-36, -10], [-24, -20], [-6, -24], [12, -20], [20, -8], [14, 6], [0, 10], [-12, 4], [-14, -8], [-4, -14], [10, -10], [18, 4], [30, 14], [40, 12], [42, 0]],
    ],
    ponds: [{ x: -30, z: 18, rx: 6, rz: 4 }],
    rivers: [],
    features: ['clocktower', 'pistons', 'vents'],
    treeDensity: 1,
  },
  {
    id: 'pistonrow', theme: 'clockwork', name: 'Piston Row', sky: 'foundry', tier: 4,
    desc: 'Two switchback lanes run in opposite directions, each to its own Core. Defend both ends.',
    paths: [
      [[-50, -26], [-34, -26], [-28, -16], [-14, -14], [-8, -24], [6, -24], [10, -12], [24, -12], [30, -22], [40, -20]],
      [[50, 26], [34, 26], [28, 16], [14, 14], [8, 24], [-6, 24], [-10, 12], [-24, 12], [-30, 22], [-40, 20]],
    ],
    ponds: [],
    rivers: [{ w: 3, pts: [[-66, 0], [-30, 1], [0, -1], [30, 1], [66, 0]] }],
    features: ['pistons', 'pipes', 'gears', 'tanks'],
    treeDensity: 1,
  },
  {
    id: 'clocksquare', theme: 'clockwork', name: 'Clocktower Square', sky: 'brass', tier: 5, hpMul: 0.65,
    desc: 'Roads from the west yard, the north gate and the east docks all end in the central square.',
    paths: [
      [[-50, -20], [-36, -20], [-30, -6], [-40, 8], [-32, 22], [-18, 16], [-14, 4], [0, 0]],
      [[16, -36], [16, -26], [30, -24], [38, -12], [28, -4], [14, -12], [6, -6], [0, 0]],
      [[50, 18], [38, 18], [30, 26], [16, 22], [22, 10], [12, 6], [4, 12], [0, 0]],
    ],
    ponds: [],
    rivers: [],
    features: ['clocktower', 'gears', 'vents', 'smokestacks'],
    treeDensity: 1,
  },
  {
    id: 'boiler', theme: 'clockwork', name: 'Boiler District', sky: 'foundry', tier: 2,
    desc: 'A long haul through the boiler yards and a shorter rush past the tanks, meeting at the Core.',
    paths: [
      [[-50, -26], [-38, -26], [-34, -14], [-40, -2], [-30, 8], [-16, 4], [-14, -10], [-2, -18], [12, -14], [14, 0], [26, 6], [38, -2]],
      [[-50, 26], [-38, 26], [-28, 18], [-16, 22], [-4, 14], [2, 24], [14, 22], [22, 14], [26, 6], [38, -2]],
    ],
    ponds: [{ x: -26, z: -12, rx: 4.5, rz: 3 }],
    rivers: [],
    features: ['tanks', 'pipes', 'smokestacks', 'vents'],
    treeDensity: 1,
  },
  {
    id: 'assembly', theme: 'clockwork', name: 'Assembly Line', sky: 'smog', tier: 1,
    desc: 'Row after row of conveyor. The longest road in the works, perfect for big turret lines.',
    paths: [
      [[-50, -26], [30, -26], [38, -20], [30, -14], [-30, -14], [-38, -8], [-30, -2], [30, -2], [38, 4], [30, 10], [-30, 10], [-38, 16], [-30, 22], [36, 22]],
    ],
    ponds: [],
    rivers: [],
    features: ['pistons', 'vents', 'pipes'],
    treeDensity: 1,
  },
  {
    id: 'pressurevalve', theme: 'clockwork', name: 'Pressure Valve', sky: 'brass', tier: 3,
    desc: 'The north gate splits into two pipelines around a coolant canal, each feeding its own Core.',
    paths: [
      [[0, -36], [0, -26], [-8, -18], [-20, -22], [-32, -16], [-24, -6], [-12, -2], [-14, 10], [-26, 14], [-38, 22]],
      [[0, -36], [0, -26], [8, -18], [20, -22], [32, -16], [24, -6], [12, -2], [14, 10], [26, 14], [38, 22]],
    ],
    ponds: [],
    rivers: [{ w: 2.6, pts: [[0, -12], [1, 0], [-1, 12], [0, 24], [0, 45]] }],
    features: ['vents', 'gears', 'pistons', 'tanks'],
    treeDensity: 1,
  },
  {
    id: 'triplegear', theme: 'clockwork', name: 'Triple Gear Exchange', sky: 'foundry', tier: 3,
    desc: 'Three lines cross in the middle of the exchange and run to three different Cores.',
    paths: [
      [[-50, -22], [-36, -22], [-26, -12], [-12, -16], [0, -8], [12, 0], [18, 12], [32, 20]],
      [[2, -36], [2, -26], [14, -24], [20, -16], [8, -10], [-6, -4], [-14, 6], [-6, 16], [2, 24]],
      [[50, -22], [36, -22], [30, -10], [18, -4], [4, 4], [-8, 10], [-20, 14], [-32, 22]],
    ],
    ponds: [],
    rivers: [],
    features: ['gears', 'pipes', 'vents'],
    treeDensity: 1,
  },
  {
    id: 'mainspring', theme: 'clockwork', name: 'The Grand Mainspring', sky: 'smog', tier: 5, hpMul: 0.6,
    desc: 'Two lines race around the rim to the south Core while a third winds into the mainspring itself.',
    paths: [
      [[-50, -24], [-36, -24], [-26, -16], [-12, -24], [2, -28], [18, -28], [32, -22], [42, -10], [44, 4], [36, 14], [34, 22]],
      [[-50, 24], [-36, 24], [-28, 14], [-14, 22], [-2, 18], [10, 24], [22, 18], [34, 22]],
      [[50, -4], [38, -4], [30, -14], [16, -18], [6, -10], [12, 2], [4, 10], [-6, 4], [-4, -6]],
    ],
    ponds: [],
    rivers: [],
    features: ['gears', 'smokestacks', 'pistons', 'vents'],
    treeDensity: 1,
  },
];
