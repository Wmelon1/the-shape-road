// Enemy models (v1.1.5 remodel). Each enemy is built once into a template (static parts merged
// into a few vertex-coloured meshes), then cheaply cloned for every spawn.
import * as THREE from 'three';
import { Builder, mergeStatic } from '../engine/model.js';
import { M as EASY } from './enemies_easy.js';
import { M as NORMAL } from './enemies_normal.js';
import { M as HARD } from './enemies_hard.js';
import { M as CATA } from './enemies_cata.js';

const M = { ...EASY, ...NORMAL, ...HARD, ...CATA };
const templates = new Map();

function makeTemplate(id, def) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const b = new Builder(body, { shadow: !!(def && (def.boss || def.mini)) });
  const fn = M[id] || M.bloblet;
  fn(b, def || {});
  const anims = body.userData.anims || [];
  delete body.userData.anims;
  root.userData.anims = anims;
  mergeStatic(root, [body], { shared: true });
  delete root.userData.anims;
  const list = [];
  root.traverse((o) => list.push(o));
  const index = new Map(list.map((o, i) => [o, i]));
  return {
    root,
    body: index.get(body),
    anims: anims.filter((a) => index.has(a.obj)).map((a) => ({ ...a, obj: index.get(a.obj) })),
  };
}

export function buildEnemyModel(id, def) {
  let tpl = templates.get(id);
  if (!tpl) templates.set(id, (tpl = makeTemplate(id, def)));
  const r = tpl.root.clone(true);
  const list = [];
  r.traverse((o) => list.push(o));
  r.userData.anims = tpl.anims.map((a) => ({ ...a, obj: list[a.obj] }));
  r.userData.body = list[tpl.body];
  return r;
}

export function hasEnemyModel(id) {
  return !!M[id];
}
