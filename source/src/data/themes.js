// Map themes (1.5). The world builder, map thumbnails and music all read from here.
//   terrain.mode: 0 = grassland, 1 = lava/basalt, 2 = riveted steel plates.
//   liquid: what ponds/rivers are made of (water, molten lava, glowing coolant).

export const THEMES = {
  grass: {
    id: 'grass',
    name: 'Grasslands',
    terrain: { mode: 0, a: 0x3f8f2a, b: 0x79c43c, c: 0xc0dc52, dirt: 0xe0bd82, dirtDark: 0xa8784a, stone: 0xa99f8e, sand: 0xeedfa8 },
    liquid: { kind: 'water', deep: 0x1d6fd1, shallow: 0x4fd0f0, foam: 0xf2fbff, glow: 1 },
    grass: true,
    gate: { stone: 0x9c9488, dark: 0x6f685f, base: 0x8c8477, ring: 0xd56cff, disc: 0x8a3cff, inner: 0xffb8ff },
    coreBase: [0xcfc6b4, 0xe9e1cf],
    cloud: 0xffffff,
    music: null,
    thumb: { ground: '#6fbf45', g2: '#7fcd50', g3: '#62ad3d', liquid: '#3aa8e8', shore: '#e9f7ff', road: '#ecc98a', roadEdge: '#6b4a2a' },
  },
  lava: {
    id: 'lava',
    name: 'Magma Wastes',
    terrain: { mode: 1, a: 0x1f1d20, b: 0x34302f, c: 0x5c5754, dirt: 0x6a625c, dirtDark: 0x3a3532, stone: 0x2c2a2b, sand: 0x151314 },
    liquid: { kind: 'lava', deep: 0xb3200a, shallow: 0xff7a1a, foam: 0xffd27a, glow: 1.25 },
    grass: false,
    gate: { stone: 0x4a4044, dark: 0x2a2326, base: 0x3a3236, ring: 0xff7a1a, disc: 0xd8431a, inner: 0xffd27a },
    coreBase: [0x4a4044, 0x6a5c5a],
    cloud: 0x4a3c3c,
    music: 'music/magma-map-soundtrack.mp3',
    thumb: { ground: '#3a3034', g2: '#4a3e40', g3: '#2c2427', liquid: '#ff6a1a', shore: '#ffd27a', road: '#8a7a70', roadEdge: '#1c1618' },
  },
  clockwork: {
    id: 'clockwork',
    name: 'Clockwork Works',
    terrain: { mode: 2, a: 0x7d838c, b: 0x9aa0a8, c: 0xa88a58, dirt: 0x55595f, dirtDark: 0x33363b, stone: 0x8a857a, sand: 0x6b6f75 },
    liquid: { kind: 'coolant', deep: 0x0a6a6a, shallow: 0x2fe0c8, foam: 0xd8fff6, glow: 1.4 },
    grass: false,
    gate: { stone: 0x6b6f78, dark: 0x4a4e56, base: 0x55595f, ring: 0xffc24a, disc: 0xd88a1a, inner: 0xfff0b0 },
    coreBase: [0x6b6f78, 0x9aa0a8],
    cloud: 0xb8b2a6,
    music: 'music/clockwork-intrigue.mp3',
    thumb: { ground: '#8a9098', g2: '#9aa0a8', g3: '#7a8088', liquid: '#2fe0c8', shore: '#d8fff6', road: '#4a4e56', roadEdge: '#ffc24a' },
  },
};

export const themeOf = (map) => THEMES[(map && map.theme) || 'grass'] || THEMES.grass;
