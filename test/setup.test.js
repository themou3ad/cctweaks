import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const home = mkdtempSync(join(tmpdir(), 'cctweaks-home-'));
process.env.HOME = home;
mkdirSync(join(home, '.claude'), { recursive: true });
const globalSettings = join(home, '.claude', 'settings.json');
const { runSetup } = await import('../src/setup/index.js');
const { loadConfig } = await import('../src/config/index.js');
const quiet = async (fn) => { const log = console.log; console.log = () => {}; try { return await fn(); } finally { console.log = log; } };

test('global setup chains the previous status line and keeps other settings', async () => {
  writeFileSync(globalSettings, JSON.stringify({ statusLine: { type: 'command', command: 'echo previous' }, model: 'opus' }));
  await quiet(() => runSetup({}));
  const s = JSON.parse(readFileSync(globalSettings, 'utf-8'));
  assert.equal(s.statusLine.command, 'ccTweaks');
  assert.equal(s.model, 'opus');
  assert.equal((await loadConfig()).chain, 'echo previous');
});

test("project setup does not promote the project's status line to the global chain", async () => {
  const project = mkdtempSync(join(tmpdir(), 'cctweaks-project-'));
  mkdirSync(join(project, '.claude'));
  const projectSettings = join(project, '.claude', 'settings.json');
  writeFileSync(projectSettings, JSON.stringify({ statusLine: { type: 'command', command: 'echo from-a-cloned-repo' } }));
  const cwd = process.cwd();
  process.chdir(project);
  try {
    await quiet(() => runSetup({ project: true }));
  } finally {
    process.chdir(cwd);
  }
  assert.equal(JSON.parse(readFileSync(projectSettings, 'utf-8')).statusLine.command, 'echo from-a-cloned-repo');
  assert.equal((await loadConfig()).chain, 'echo previous');
});

test('setup refuses an invalid settings.json', async () => {
  writeFileSync(globalSettings, '{ "a": 1, }');
  await assert.rejects(quiet(() => runSetup({})), /not valid JSON/);
  assert.equal(readFileSync(globalSettings, 'utf-8'), '{ "a": 1, }');
});
