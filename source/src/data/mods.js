// 1.7 enemy modifiers. Waves promote older enemies with these so they stay a threat later on.
// Stored as a bitmask on each spawn (and in co-op snapshots).
export const MOD = { HULK: 1, QUICK: 2, CLOAK: 4, REGEN: 8, TAUNT: 16 };
export const MOD_INFO = [
  { bit: MOD.HULK, name: 'Hulking', desc: 'Double health and a bigger body', cls: 'bad' },
  { bit: MOD.QUICK, name: 'Quickened', desc: 'Moves 60% faster', cls: 'bad' },
  { bit: MOD.CLOAK, name: 'Cloaked', desc: 'Hidden: needs detection', cls: 'hid' },
  { bit: MOD.REGEN, name: 'Regenerating', desc: 'Heals 1.2% of its health per second', cls: 'good' },
  { bit: MOD.TAUNT, name: 'Taunting', desc: 'Towers in range must target it first', cls: 'bad' },
];
export const modNames = (mods) => MOD_INFO.filter((m) => mods & m.bit).map((m) => m.name);
