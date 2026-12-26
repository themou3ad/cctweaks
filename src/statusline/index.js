import { parseStdin } from './parser.js';
import { transform } from './transformer.js';
import { format } from './formatter.js';
import { render } from './renderer.js';
import { runChainedCommand } from './chain.js';

import { getSkin } from '../skins/registry.js';
import { loadConfig } from '../config/index.js';
import { getContextWarning } from '../monitor/index.js';

export async function runStatusLine({ stdin, stdout, skin: skinOverride, stats: statsOverride }) {
  const config = await loadConfig({
    ...(skinOverride && { skin: skinOverride }),
    ...(statsOverride && { stats: statsOverride }),
  });

  const skin = getSkin(config.skin);
  const enabledStats = config.stats;

  const raw = await parseStdin(stdin, config.stdinTimeoutMs);

  // Run chained command (previous statusLine) in parallel with our processing
  const chainPromise = config.chain
    ? runChainedCommand(config.chain, raw)
    : Promise.resolve('');

  const stats = await transform(raw, {
    countTurns: enabledStats.includes('turns'),
    branch: enabledStats.includes('branch'),
  });
  const segments = format(stats, skin, enabledStats);

  // Add context warning if threshold exceeded
  const warning = getContextWarning(stats, config);
  if (warning) {
    segments.push({ key: 'warning', display: warning });
  }

  // If chained command produced output, prepend it on its own line
  const chainOutput = await chainPromise;
  if (chainOutput) {
    stdout.write(chainOutput + '\n');
  }

  render(segments, skin, stdout);
}
