#!/usr/bin/env node

import { route } from '../src/cli/router.js';

try {
  await route(process.argv.slice(2));
} catch {
  // Silent exit — never break Claude Code's status line
  process.exit(0);
}
