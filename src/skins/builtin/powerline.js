import { ANSI, wrap } from '../../shared/ansi.js';
import { formatDuration, formatCost, formatTokens, buildBar } from '../../shared/format.js';

const SEP = '\uE0B0'; // powerline arrow
const SEP_THIN = '\uE0B1'; // powerline thin arrow

function segment(text, fg, bg, nextBg) {
  const content = `${fg}${bg} ${text} ${ANSI.reset}`;
  const arrow = `${bg.replace('[4', '[3')}${nextBg}${SEP}${ANSI.reset}`;
  return content + arrow;
}

export const powerlineSkin = {
  name: 'powerline',
  separator: '',

  model(stats) {
    return segment(stats.modelName, ANSI.brightWhite, ANSI.bgBlue, ANSI.bgBlack);
  },

  folder(stats) {
    if (!stats.currentDir) return '';
    return segment(stats.currentDir, ANSI.brightWhite, ANSI.bg256(238), ANSI.bgBlack);
  },

  branch(stats) {
    if (!stats.branch) return '';
    return segment(`\uE0A0 ${stats.branch}`, ANSI.black, ANSI.bgGreen, ANSI.bgBlack);
  },

  context(stats) {
    const pct = stats.contextUsedPct;
    const used = formatTokens(stats.currentInputTokens + stats.currentOutputTokens);
    const total = formatTokens(stats.contextWindowSize);
    let bg;
    if (pct < 50) bg = ANSI.bgGreen;
    else if (pct < 70) bg = ANSI.bgYellow;
    else if (pct < 85) bg = ANSI.bg256(208);
    else bg = ANSI.bgRed;

    return segment(`${pct}% ${used}/${total}`, ANSI.black, bg, ANSI.bgBlack);
  },

  cost(stats) {
    return segment(formatCost(stats.costUsd), ANSI.brightYellow, ANSI.bg256(236), ANSI.bgBlack);
  },

  duration(stats) {
    return segment(formatDuration(stats.durationMs), ANSI.brightCyan, ANSI.bg256(238), ANSI.bgBlack);
  },

  tokens(stats) {
    const input = formatTokens(stats.totalInputTokens);
    const output = formatTokens(stats.totalOutputTokens);
    return segment(`${input}\u2191${output}\u2193`, ANSI.white, ANSI.bg256(240), ANSI.bgBlack);
  },

  turns(stats) {
    if (stats.turns == null) return '';
    return segment(`${stats.turns}t`, ANSI.brightMagenta, ANSI.bg256(236), ANSI.bgBlack);
  },

  rateLimit(stats) {
    if (!stats.rateLimit5h || stats.rateLimit5h.usedPct < 80) return '';
    return segment(`\u26A0 ${stats.rateLimit5h.usedPct}%`, ANSI.brightWhite, ANSI.bgRed, ANSI.bgBlack);
  },

  wrapLine(line) {
    return line;
  },
};
