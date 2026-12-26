import { ANSI, wrap } from '../../shared/ansi.js';
import { formatDuration, formatCost, formatTokens, colorBar, colorByThreshold } from '../../shared/format.js';

export const defaultSkin = {
  name: 'default',
  separator: ` ${ANSI.dim}\u2502${ANSI.reset} `,

  model(stats) {
    return wrap(stats.modelName, ANSI.bold, ANSI.cyan);
  },

  context(stats) {
    const bar = colorBar(stats.contextUsedPct, 10);
    const pct = colorByThreshold(stats.contextUsedPct, `${stats.contextUsedPct}%`);
    const used = formatTokens(stats.currentInputTokens + stats.currentOutputTokens);
    const total = formatTokens(stats.contextWindowSize);
    const detail = wrap(`(${used}/${total})`, ANSI.dim);

    if (stats.contextUsedPct >= 85) {
      return `${wrap('\u{1F480}', ANSI.red)} ${bar} ${pct} ${detail}`;
    }
    return `${bar} ${pct} ${detail}`;
  },

  cost(stats) {
    return wrap(formatCost(stats.costUsd), ANSI.brightYellow);
  },

  duration(stats) {
    return wrap(formatDuration(stats.durationMs), ANSI.brightBlue);
  },

  tokens(stats) {
    const input = formatTokens(stats.totalInputTokens);
    const output = formatTokens(stats.totalOutputTokens);
    return `${wrap(input, ANSI.dim)}in/${wrap(output, ANSI.dim)}out`;
  },

  turns(stats) {
    if (stats.turns == null) return '';
    return `${wrap(String(stats.turns), ANSI.brightMagenta)} turns`;
  },

  rateLimit(stats) {
    if (!stats.rateLimit5h || stats.rateLimit5h.usedPct < 80) return '';
    return wrap(`\u26A0 API ${stats.rateLimit5h.usedPct}%`, ANSI.bold, ANSI.red);
  },

  wrapLine(line) {
    return line;
  },
};
