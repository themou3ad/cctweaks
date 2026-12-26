import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gitBranch } from '../src/statusline/git.js';

function repo(head) {
  const dir = mkdtempSync(join(tmpdir(), 'cctweaks-git-'));
  mkdirSync(join(dir, '.git'));
  writeFileSync(join(dir, '.git', 'HEAD'), head);
  return dir;
}

test('branch of the repository, also from a subfolder', () => {
  const dir = repo('ref: refs/heads/feat/status-line\n');
  mkdirSync(join(dir, 'src', 'deep'), { recursive: true });
  assert.equal(gitBranch(dir), 'feat/status-line');
  assert.equal(gitBranch(join(dir, 'src', 'deep')), 'feat/status-line');
});

test('detached HEAD gives the short commit id', () => {
  assert.equal(gitBranch(repo('0123456789abcdef0123456789abcdef01234567\n')), '0123456');
});

test('worktree: .git is a file pointing to the real git dir', () => {
  const main = repo('ref: refs/heads/main\n');
  const wtGit = join(main, '.git', 'worktrees', 'wt');
  mkdirSync(wtGit, { recursive: true });
  writeFileSync(join(wtGit, 'HEAD'), 'ref: refs/heads/fix/turns\n');
  const wt = mkdtempSync(join(tmpdir(), 'cctweaks-wt-'));
  writeFileSync(join(wt, '.git'), `gitdir: ${wtGit}\n`);
  assert.equal(gitBranch(wt), 'fix/turns');
});

test('outside a repository or without a directory: null', () => {
  assert.equal(gitBranch(mkdtempSync(join(tmpdir(), 'cctweaks-none-'))), null);
  assert.equal(gitBranch(''), null);
});
