import { join } from 'node:path';
import { homedir } from 'node:os';
import { readJSON, readJSONStrict, writeJSON } from '../shared/fs.js';
import { DEFAULTS } from './defaults.js';

const CONFIG_PATH = join(homedir(), '.config', 'ccTweaks', 'config.json');

export function getConfigPath() {
  return CONFIG_PATH;
}

function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] != null && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else if (source[key] !== undefined) {
      result[key] = source[key];
    }
  }
  return result;
}

export async function loadConfig(cliOverrides = {}) {
  const fileConfig = (await readJSON(CONFIG_PATH)) || {};
  return deepMerge(deepMerge(DEFAULTS, fileConfig), cliOverrides);
}

export async function saveConfig(config) {
  await writeJSON(CONFIG_PATH, config);
}

export async function getConfig(key) {
  const config = await loadConfig();
  return key.split('.').reduce((obj, k) => obj?.[k], config);
}

export async function setConfig(key, value) {
  // Strict: an invalid config.json must not be replaced by a single key.
  const fileConfig = (await readJSONStrict(CONFIG_PATH)) || {};
  const keys = key.split('.');
  let target = fileConfig;
  for (let i = 0; i < keys.length - 1; i++) {
    target[keys[i]] = target[keys[i]] || {};
    target = target[keys[i]];
  }
  target[keys[keys.length - 1]] = value;
  await saveConfig(fileConfig);
}

export async function resetConfig() {
  await saveConfig({});
}
