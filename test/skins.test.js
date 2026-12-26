import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const home = mkdtempSync(join(tmpdir(), 'cctweaks-home-'));
process.env.HOME = home;
const { isValidSkinName, getSkin, hasSkin, listSkins, customSkinsDir } = await import('../src/skins/registry.js');

test('skin names cannot leave the skins folder', () => {
  for (const ok of ['ocean', 'my-skin_2', 'A1']) assert.equal(isValidSkinName(ok), true, ok);
  for (const bad of ['../../.claude/settings', 'a/b', '.hidden', '', 'x'.repeat(65), null, 42]) {
    assert.equal(isValidSkinName(bad), false, String(bad));
  }
});

test('a custom JSON skin is loaded with its separator', () => {
  mkdirSync(customSkinsDir(), { recursive: true });
  writeFileSync(join(customSkinsDir(), 'ocean.json'), JSON.stringify({ name: 'ocean', separator: ' ~ ' }));
  assert.equal(hasSkin('ocean'), true);
  const skin = getSkin('ocean');
  assert.equal(skin.separator, ' ~ ');
  assert.equal(typeof skin.model, 'function');
  assert.ok(listSkins().some((s) => s.name === 'ocean' && s.custom));
  assert.equal(getSkin('missing').name, 'default');
  assert.equal(hasSkin('../ocean'), false);
});
