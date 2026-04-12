import { defaultSkin } from './builtin/default.js';
import { minimalSkin } from './builtin/minimal.js';
import { neonSkin } from './builtin/neon.js';
import { powerlineSkin } from './builtin/powerline.js';

const registry = new Map([
  ['default', defaultSkin],
  ['minimal', minimalSkin],
  ['neon', neonSkin],
  ['powerline', powerlineSkin],
]);

export function getSkin(name) {
  return registry.get(name) || registry.get('default');
}

export function listSkins() {
  return [...registry.values()];
}

export function registerSkin(name, skin) {
  registry.set(name, skin);
}

export function hasSkin(name) {
  return registry.has(name);
}
