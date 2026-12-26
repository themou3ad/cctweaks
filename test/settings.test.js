// Runs against a throwaway HOME: never touches the real ~/.claude.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, symlinkSync, writeFileSync, lstatSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const home = mkdtempSync(join(tmpdir(), 'cctweaks-home-'));
process.env.HOME = home;
const settingsPath = join(home, '.claude', 'settings.json');
mkdirSync(join(home, '.claude'), { recursive: true });

const { updateSettings } = await import('../src/shared/claude.js');
const { readJSONStrict, writeJSON } = await import('../src/shared/fs.js');
const { installSoundHooks, removeSoundHooks, isSoundHook } = await import('../src/sounds/hooks.js');
const { setConfig, getConfigPath } = await import('../src/config/index.js');

test('an invalid settings.json is refused, never overwritten', async () => {
  const broken = '{ "permissions": { "allow": ["Bash(ls)"] }, }\n'; // trailing comma
  writeFileSync(settingsPath, broken);
  await assert.rejects(updateSettings((s) => { s.statusLine = { type: 'command', command: 'ccTweaks' }; }), /not valid JSON/);
  assert.equal(readFileSync(settingsPath, 'utf-8'), broken);
});

test('other settings are kept and a backup is made', async () => {
  writeFileSync(settingsPath, JSON.stringify({ permissions: { allow: ['Bash(ls)'] }, env: { A: '1' } }));
  await updateSettings((s) => { s.statusLine = { type: 'command', command: 'ccTweaks' }; });
  const after = JSON.parse(readFileSync(settingsPath, 'utf-8'));
  assert.deepEqual(after.permissions, { allow: ['Bash(ls)'] });
  assert.deepEqual(after.env, { A: '1' });
  assert.equal(after.statusLine.command, 'ccTweaks');
  assert.deepEqual(JSON.parse(readFileSync(settingsPath + '.cctweaks-backup', 'utf-8')).env, { A: '1' });
});

test('missing file reads as null; a symlinked file is written through', async () => {
  assert.equal(await readJSONStrict(join(home, 'nope.json')), null);
  const real = join(home, 'dotfiles-settings.json');
  writeFileSync(real, '{}');
  const link = join(home, 'linked.json');
  symlinkSync(real, link);
  await writeJSON(link, { a: 1 });
  assert.ok(lstatSync(link).isSymbolicLink());
  assert.deepEqual(JSON.parse(readFileSync(real, 'utf-8')), { a: 1 });
});

test('sound hooks: no foreign field, user hooks kept, old tagged entries cleaned', async () => {
  const userHook = { matcher: '*', hooks: [{ type: 'command', command: 'say done' }] };
  const legacy = { matcher: 'AskUserQuestion', hooks: [{ type: 'command', command: 'ccTweaks _play question' }], _tag: 'ccTweaks-sound' };
  writeFileSync(settingsPath, JSON.stringify({ hooks: { Stop: [userHook], PostToolUse: [legacy] } }));
  await installSoundHooks();
  await installSoundHooks(); // idempotent
  let s = JSON.parse(readFileSync(settingsPath, 'utf-8'));
  assert.equal(JSON.stringify(s).includes('_tag'), false);
  assert.equal(s.hooks.PostToolUse, undefined); // the question sound moved to PreToolUse
  assert.equal(s.hooks.PreToolUse.filter(isSoundHook).length, 1);
  assert.equal(s.hooks.Stop.filter(isSoundHook).length, 1);
  assert.deepEqual(s.hooks.Stop.filter((h) => !isSoundHook(h)), [userHook]);
  await removeSoundHooks();
  s = JSON.parse(readFileSync(settingsPath, 'utf-8'));
  assert.deepEqual(s.hooks, { Stop: [userHook] });
});

test('an invalid config.json is refused by setConfig', async () => {
  mkdirSync(join(home, '.config', 'ccTweaks'), { recursive: true });
  writeFileSync(getConfigPath(), '{ nope');
  await assert.rejects(setConfig('skin', 'neon'), /not valid JSON/);
  assert.equal(readFileSync(getConfigPath(), 'utf-8'), '{ nope');
  assert.ok(existsSync(getConfigPath()));
});
