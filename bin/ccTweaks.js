#!/usr/bin/env node

import { route } from '../src/cli/router.js';

const argv = process.argv.slice(2);

try {
  await route(argv);
} catch (err) {
  // The status line (no command) and the hook commands (_play, _motd) must
  // never break Claude Code: they exit quietly. A command typed by the user
  // says what went wrong.
  if (argv.length > 0 && !argv[0].startsWith('_')) {
    console.error(`ccTweaks: ${err?.message ?? err}`);
    process.exit(1);
  }
  process.exit(0);
}
