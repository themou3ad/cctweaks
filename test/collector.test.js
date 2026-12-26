import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const home = mkdtempSync(join(tmpdir(), 'cctweaks-home-'));
process.env.HOME = home;
const { collectSessions } = await import('../src/analytics/collector.js');

test('sessions are read from ~/.claude/projects/<project>/*.jsonl', async () => {
  const dir = join(home, '.claude', 'projects', '-Users-me-dev-my-app');
  mkdirSync(dir, { recursive: true });
  const reply = (id, ts) => ({ type: 'assistant', timestamp: ts, message: { id, usage: { input_tokens: 10, output_tokens: 100 } } });
  const lines = [
    { type: 'user', cwd: '/Users/me/dev/my-app', timestamp: '2026-12-01T10:00:00Z', message: { content: 'hello' } },
    reply('m1', '2026-12-01T10:00:05Z'),
    reply('m1', '2026-12-01T10:00:06Z'), // same reply written twice
    { type: 'user', timestamp: '2026-12-01T10:00:07Z', message: { content: [{ type: 'tool_result', content: 'ok' }] } },
    { ...reply('m2', '2026-12-01T10:01:00Z'), isSidechain: true },
    reply('m3', '2026-12-01T10:02:00Z'),
  ];
  writeFileSync(join(dir, 'abc.jsonl'), lines.map((l) => JSON.stringify(l)).join('\n') + '\n');
  const [s] = await collectSessions();
  assert.equal(s.project, 'my-app');
  assert.equal(s.turns, 1);
  assert.equal(s.totalInputTokens, 20);
  assert.equal(s.totalOutputTokens, 200);
  assert.equal(s.date, '2026-12-01');
  assert.equal(s.durationMs, 120_000);
});
