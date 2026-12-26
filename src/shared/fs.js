import { copyFile, mkdir, readFile, realpath, rename, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname } from 'node:path';

// Lenient read, for paths that only display things (status line, config
// defaults): any problem gives null.
export async function readJSON(filePath) {
  try {
    const content = await readFile(filePath, 'utf-8');
    return JSON.parse(content);
  } catch {
    return null;
  }
}

// Strict read, for every read that is followed by a write: a missing file gives
// null, but an unreadable or invalid one throws, so that a broken file is never
// replaced by a nearly empty one (which would wipe the user's settings).
export async function readJSONStrict(filePath) {
  let content;
  try {
    content = await readFile(filePath, 'utf-8');
  } catch (err) {
    if (err.code === 'ENOENT') return null;
    throw new Error(`Cannot read ${filePath}: ${err.message}. Nothing was changed.`);
  }
  let data;
  try {
    data = JSON.parse(content);
  } catch (err) {
    throw new Error(`${filePath} is not valid JSON (${err.message}). Fix it first: nothing was changed.`);
  }
  if (data === null || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`${filePath} does not contain a JSON object. Nothing was changed.`);
  }
  return data;
}

// Atomic write: a temporary file renamed over the target, so a crash never
// leaves a half-written file. A symlinked target (dotfiles managers) is
// written through, the link itself is kept.
export async function writeJSON(filePath, data) {
  let target = filePath;
  if (existsSync(filePath)) target = await realpath(filePath);
  await mkdir(dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  await rename(tmp, target);
}

export async function backupFile(filePath, suffix = '.cctweaks-backup') {
  if (!existsSync(filePath)) return null;
  const backup = filePath + suffix;
  await copyFile(filePath, backup);
  return backup;
}

export function fileExists(filePath) {
  return existsSync(filePath);
}
