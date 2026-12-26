import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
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

export function customSkinsDir() {
  return join(homedir(), '.config', 'ccTweaks', 'skins');
}

// A skin name becomes a file name: letters, digits, - and _ only, so that a
// shared skin file cannot write outside the skins folder ("../../x").
export function isValidSkinName(name) {
  return typeof name === 'string' && /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/.test(name);
}

// Custom skin: a JSON file in the skins folder. It is the default skin with
// its own separator (the only setting a JSON skin carries).
function loadCustomSkin(name) {
  if (!isValidSkinName(name) || registry.has(name)) return null;
  const file = join(customSkinsDir(), `${name}.json`);
  if (!existsSync(file)) return null;
  try {
    const data = JSON.parse(readFileSync(file, 'utf-8'));
    return {
      ...defaultSkin,
      name,
      description: typeof data.description === 'string' ? data.description : '',
      separator: typeof data.separator === 'string' ? data.separator : defaultSkin.separator,
      custom: true,
    };
  } catch {
    return null;
  }
}

export function getSkin(name) {
  return registry.get(name) || loadCustomSkin(name) || registry.get('default');
}

export function listSkins() {
  const custom = [];
  try {
    for (const file of readdirSync(customSkinsDir())) {
      if (!file.endsWith('.json')) continue;
      const skin = loadCustomSkin(file.slice(0, -5));
      if (skin) custom.push(skin);
    }
  } catch {
    // no custom skins folder
  }
  return [...registry.values(), ...custom];
}

export function registerSkin(name, skin) {
  registry.set(name, skin);
}

export function hasSkin(name) {
  return registry.has(name) || loadCustomSkin(name) !== null;
}
