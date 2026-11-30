// Renders 3D tower / enemy portraits into images for the UI using a small offscreen GPU renderer.
import * as THREE from 'three';
import { buildTowerModel } from '../models/towers.js';
import { buildEnemyModel } from '../models/enemies.js';
import { disposeOwned } from '../engine/model.js';
import { ENEMIES } from '../data/enemies.js';

let renderer = null, scene = null, camera = null;
const cache = new Map();

function setup() {
  if (renderer) return;
  const canvas = document.createElement('canvas');
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setSize(160, 160, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.9);
  sun.position.set(4, 8, 6);
  scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xcfe8ff, 0x6a8a4a, 1.5));
}

function snap(obj, height, dist = 1) {
  setup();
  scene.add(obj);
  const box = new THREE.Box3().setFromObject(obj);
  const size = box.getSize(new THREE.Vector3());
  const c = box.getCenter(new THREE.Vector3());
  const r = Math.max(size.x, size.y, size.z) * 0.62 * dist;
  const d = r / Math.tan((camera.fov * Math.PI) / 360);
  camera.position.set(c.x + d * 0.55, c.y + d * 0.42, c.z + d * 0.75);
  camera.lookAt(c.x, c.y - size.y * 0.02, c.z);
  renderer.setClearColor(0x000000, 0);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  scene.remove(obj);
  disposeOwned(obj);
  return url;
}

export function towerIcon(id, level = 0, skin = null) {
  const key = `t:${id}:${level}:${skin || ''}`;
  if (cache.has(key)) return cache.get(key);
  const m = buildTowerModel(id, level, { shadow: false, skin: skin || undefined });
  const url = snap(m);
  cache.set(key, url);
  return url;
}

export function enemyIcon(id) {
  const key = `e:${id}`;
  if (cache.has(key)) return cache.get(key);
  const def = ENEMIES[id];
  const m = buildEnemyModel(id, def);
  if (def && def.flying) m.position.y = 1;
  m.rotation.y = -0.5;
  const url = snap(m);
  cache.set(key, url);
  return url;
}

export function pregenerate(ids, onProgress) {
  ids.forEach((id, i) => {
    towerIcon(id, 0);
    if (onProgress) onProgress((i + 1) / ids.length);
  });
}

// dev builds only: lets the browser console render skin contact sheets
if (typeof __DEV__ !== "undefined" && __DEV__ && typeof window !== "undefined") {
  window.__towerIcon = towerIcon;
  // big uncached render from any side: __towerShot('pellet', 7, 'pellet.ultimate', { size: 400, ang: Math.PI })
  window.__towerShot = (id, level, skin, o = {}) => {
    setup();
    const size = o.size || 400;
    renderer.setSize(size, size, false);
    const m = buildTowerModel(id, level, { shadow: false, skin: skin || undefined });
    m.rotation.y = o.ang || 0;
    const url = snap(m, 0, o.dist || 1);
    renderer.setSize(160, 160, false);
    return url;
  };
}
