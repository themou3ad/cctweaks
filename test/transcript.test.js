import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { countTurns, isUserTurn } from '../src/statusline/transcript.js';

const prompt = (text) => ({ type: 'user', message: { role: 'user', content: text } });

test('a typed prompt is a turn, as a string or as text parts', () => {
  assert.equal(isUserTurn(prompt('fix the bug')), true);
  assert.equal(isUserTurn(prompt([{ type: 'text', text: 'look at this' }, { type: 'image' }])), true);
  assert.equal(isUserTurn(prompt('<command-name>/clear</command-name>')), true);
});

test('tool results, meta lines and injected notices are not turns', () => {
  assert.equal(isUserTurn(prompt([{ type: 'tool_result', tool_use_id: 'x', content: 'ok' }])), false);
  assert.equal(isUserTurn({ ...prompt('caveat'), isMeta: true }), false);
  assert.equal(isUserTurn({ ...prompt('summary'), isCompactSummary: true }), false);
  assert.equal(isUserTurn({ ...prompt('subagent task'), isSidechain: true }), false);
  assert.equal(isUserTurn(prompt('<task-notification>done</task-notification>')), false);
  assert.equal(isUserTurn(prompt('<local-command-stdout></local-command-stdout>')), false);
  assert.equal(isUserTurn(prompt('')), false);
  assert.equal(isUserTurn({ type: 'assistant', message: { content: 'hi' } }), false);
});

test('countTurns counts the prompts of a transcript file', async () => {
  const file = join(mkdtempSync(join(tmpdir(), 'cctweaks-')), 'session.jsonl');
  const lines = [
    prompt('first'),
    { type: 'assistant', message: { content: [{ type: 'tool_use', id: 'a' }] } },
    prompt([{ type: 'tool_result', tool_use_id: 'a', content: 'ok' }]),
    prompt('<task-notification>bg done</task-notification>'),
    prompt('second'),
  ];
  writeFileSync(file, lines.map((l) => JSON.stringify(l)).join('\n') + '\nnot json\n');
  assert.equal(await countTurns(file), 2);
  assert.equal(await countTurns(join(tmpdir(), 'missing.jsonl')), null);
});
