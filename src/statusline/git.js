import { readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

// Current git branch of a directory, read straight from .git/HEAD: the status
// line is redrawn often, and spawning `git` each time would be slow.
// Handles worktrees and submodules, where .git is a file "gitdir: <path>".
// Returns the branch name, the short commit id when HEAD is detached, or null
// outside a repository.
export function gitBranch(startDir) {
  if (!startDir) return null;
  let dir = resolve(startDir);
  for (;;) {
    const gitPath = join(dir, '.git');
    let gitDir = null;
    try {
      const st = statSync(gitPath);
      if (st.isDirectory()) {
        gitDir = gitPath;
      } else if (st.isFile()) {
        const match = readFileSync(gitPath, 'utf-8').match(/^gitdir:\s*(.+)\s*$/m);
        if (match) gitDir = resolve(dir, match[1].trim());
      }
    } catch {
      // no .git here, keep walking up
    }
    if (gitDir) {
      try {
        const head = readFileSync(join(gitDir, 'HEAD'), 'utf-8').trim();
        const ref = head.match(/^ref:\s*refs\/heads\/(.+)$/);
        if (ref) return ref[1];
        if (/^[0-9a-f]{40,64}$/.test(head)) return head.slice(0, 7);
      } catch {
        // unreadable HEAD
      }
      return null;
    }
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}
