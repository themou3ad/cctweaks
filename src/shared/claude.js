import { join } from 'node:path';
import { homedir } from 'node:os';
import { backupFile, readJSONStrict, writeJSON } from './fs.js';

export function getSettingsPath(scope = 'global') {
  if (scope === 'global') return join(homedir(), '.claude', 'settings.json');
  return join(process.cwd(), '.claude', 'settings.json');
}

// Throws on an unreadable or invalid settings.json (see readJSONStrict).
export async function readSettings(scope = 'global') {
  return (await readJSONStrict(getSettingsPath(scope))) || {};
}

// Read-modify-write of Claude Code's settings.json. Every other key is kept
// as is; the previous file is copied to settings.json.cctweaks-backup first.
export async function updateSettings(updater, scope = 'global') {
  const path = getSettingsPath(scope);
  const settings = await readSettings(scope);
  updater(settings);
  await backupFile(path);
  await writeJSON(path, settings);
  return settings;
}
