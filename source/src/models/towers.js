// Tower models (v1.1 orb redesign). Each builder receives (b, L) where L is the upgrade level
// (0..max) and adds a clear visual change for every level. Builders return
// { yaw, muzzles, noAim? }: `yaw` turns toward the target, `muzzles` are effect origins.
// Offense/defense are humanoids (floating orb-folk), turrets or entities; support is free-form.
import * as THREE from 'three';
import { Builder, mergeStatic } from '../engine/model.js';
import { T as OFF } from './towers_offense.js';
import { T as DEF } from './towers_defense.js';
import { T as SUP } from './towers_support.js';
import { T as V13T } from './towers_v13_turrets.js';
import { T as V13H } from './towers_v13_humanoids.js';
import { TOWER_MAP, visLevel } from '../data/towers.js';
import { SKIN_MAP } from '../data/skins.js';
import { buildSkinned } from './skins.js';

const T = { ...OFF, ...DEF, ...SUP, ...V13T, ...V13H };

export function buildTowerModel(id, L, opts = {}) {
  const root = new THREE.Group();
  const b = new Builder(root, { shadow: opts.shadow !== false });
  const fn = T[id] || T.pellet;
  // builders get the visual level plus the raw level (for looks added on reshaped level tracks)
  const vl = visLevel(TOWER_MAP[id], L);
  const skin = opts.skin ? SKIN_MAP[opts.skin] : null;
  const refs = (skin && skin.tower === id ? buildSkinned(skin, fn, b, root, vl, L) : fn(b, vl, L)) || {};
  root.userData.refs = refs;
  if (opts.merge !== false) mergeStatic(root, [refs.yaw, ...(refs.muzzles || [])]);
  return root;
}

export const TOWER_BUILDERS = T;
