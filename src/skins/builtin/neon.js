import { ANSI, wrap } from '../../shared/ansi.js';
import { formatDuration, formatCost, formatTokens, buildBar } from '../../shared/format.js';

export const neonSkin = {
  name: 'neon',
  separator: ` ${ANSI.fg256(240)}\u2503${ANSI.reset} `,

  model(stats) {
    return wrap(`\u2726 ${stats.modelName}`, ANSI.bold, ANSI.pink);
  },

  folder(stats) {
    if (!stats.currentDir) return '';
    return wrap(`\u25A3 ${stats.currentDir}`, ANSI.brightCyan);
  },

  branch(stats) {
    if (!stats.branch) return '';
    return wrap(`\u2387 ${stats.branch}`, ANSI.lime);
  },

  context(stats) {
    const pct = stats.contextUsedPct;
    const bar = buildBar(pct, 10, '\u25CF', '\u25CB');
    let color;
    if (pct < 50) color = ANSI.lime;
    else if (pct < 70) color = ANSI.brightYellow;
    else if (pct < 85) color = ANSI.orange;
    else color = ANSI.brightRed;

    const used = formatTokens(stats.currentInputTokens + stats.currentOutputTokens);
    const total = formatTokens(stats.contextWindowSize);
    return `${color}${bar} ${pct}%${ANSI.reset} ${ANSI.fg256(240)}${used}/${total}${ANSI.reset}`;
  },

  cost(stats) {
    return wrap(`\u{1F4B0} ${formatCost(stats.costUsd)}`, ANSI.brightYellow);
  },

  duration(stats) {
    return wrap(`\u23F1 ${formatDuration(stats.durationMs)}`, ANSI.sky);
  },

  tokens(stats) {
    const input = formatTokens(stats.totalInputTokens);
    const output = formatTokens(stats.totalOutputTokens);
    return `${wrap(input, ANSI.purple)}\u2191 ${wrap(output, ANSI.teal)}\u2193`;
  },

  turns(stats) {
    if (stats.turns == null) return '';
    return wrap(`\u21BB ${stats.turns}`, ANSI.coral);
  },

  rateLimit(stats) {
    if (!stats.rateLimit5h || stats.rateLimit5h.usedPct < 80) return '';
    return wrap(`\u{1F525} API ${stats.rateLimit5h.usedPct}%`, ANSI.bold, ANSI.brightRed, ANSI.blink);
  },

  wrapLine(line) {
    return `${ANSI.fg256(240)}\u2590${ANSI.reset} ${line} ${ANSI.fg256(240)}\u258C${ANSI.reset}`;
  },
};
