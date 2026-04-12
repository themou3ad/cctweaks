import { join } from 'node:path';
import { homedir } from 'node:os';
import { readJSON, writeJSON } from './fs.js';

const GLOBAL_SETTINGS_PATH = join(homedir(), '.claude', 'settings.json');

export function getSettingsPath(scope = 'global') {
  if (scope === 'global') return GLOBAL_SETTINGS_PATH;
  return join(process.cwd(), '.claude', 'settings.json');
}

export async function readSettings(scope = 'global') {
  return (await readJSON(getSettingsPath(scope))) || {};
}

export async function writeSettings(settings, scope = 'global') {
  await writeJSON(getSettingsPath(scope), settings);
}

export async function updateSettings(updater, scope = 'global') {
  const settings = await readSettings(scope);
  updater(settings);
  await writeSettings(settings, scope);
  return settings;
}
