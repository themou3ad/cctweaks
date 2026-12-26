import { ANSI, wrap } from '../../shared/ansi.js';
import { formatDuration, formatCost, formatTokens } from '../../shared/format.js';

export const minimalSkin = {
  name: 'minimal',
  separator: ` ${ANSI.dim}\u00B7${ANSI.reset} `,

  model(stats) {
    const short = stats.modelName.toLowerCase().replace(/\s+/g, '');
    return wrap(short, ANSI.dim);
  },

  folder(stats) {
    if (!stats.currentDir) return '';
    return wrap(stats.currentDir, ANSI.dim);
  },

  branch(stats) {
    if (!stats.branch) return '';
    return wrap(`@${stats.branch}`, ANSI.dim);
  },

  context(stats) {
    return wrap(`ctx:${stats.contextUsedPct}%`, ANSI.dim);
  },

  cost(stats) {
    return wrap(formatCost(stats.costUsd), ANSI.dim);
  },

  duration(stats) {
    return wrap(formatDuration(stats.durationMs), ANSI.dim);
  },

  tokens() {
    return '';
  },

  turns(stats) {
    if (stats.turns == null) return '';
    return wrap(`${stats.turns}t`, ANSI.dim);
  },

  rateLimit(stats) {
    if (!stats.rateLimit5h || stats.rateLimit5h.usedPct < 80) return '';
    return wrap(`api:${stats.rateLimit5h.usedPct}%`, ANSI.red);
  },

  wrapLine(line) {
    return line;
  },
};
