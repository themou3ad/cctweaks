import { ANSI, wrap } from '../shared/ansi.js';
import { formatTokens, formatDuration } from '../shared/format.js';

const MAX_BAR_WIDTH = 30;

export function renderBarChart(data, { labelKey, valueKey, formatValue, title }) {
  if (data.length === 0) {
    console.log(wrap('  No data available.', ANSI.dim));
    return;
  }

  if (title) console.log(wrap(`\n${title}\n`, ANSI.bold));

  const maxValue = Math.max(...data.map((d) => d[valueKey]));
  const maxLabelLen = Math.max(...data.map((d) => String(d[labelKey]).length));

  for (const entry of data) {
    const value = entry[valueKey];
    const barLen = maxValue > 0 ? Math.round((value / maxValue) * MAX_BAR_WIDTH) : 0;
    const bar = '\u2588'.repeat(barLen);
    const label = String(entry[labelKey]).padEnd(maxLabelLen);
    const formatted = formatValue ? formatValue(value) : String(value);

    let barColor;
    const ratio = maxValue > 0 ? value / maxValue : 0;
    if (ratio < 0.33) barColor = ANSI.green;
    else if (ratio < 0.66) barColor = ANSI.yellow;
    else barColor = ANSI.cyan;

    console.log(`  ${wrap(label, ANSI.dim)} ${barColor}${bar}${ANSI.reset} ${formatted}`);
  }
}

export function renderSummary(totals) {
  console.log(wrap('\nSummary\n', ANSI.bold));
  console.log(`  Sessions:  ${wrap(String(totals.sessions), ANSI.cyan)}`);
  console.log(`  Turns:     ${wrap(String(totals.turns), ANSI.cyan)}`);
  console.log(`  Tokens:    ${wrap(formatTokens(totals.totalInputTokens), ANSI.dim)}in / ${wrap(formatTokens(totals.totalOutputTokens), ANSI.dim)}out`);
  console.log(`  Duration:  ${wrap(formatDuration(totals.durationMs), ANSI.brightBlue)}`);

  if (totals.sessions > 0) {
    const avg = totals.totalTokens / totals.sessions;
    console.log(`  Avg/sess:  ${wrap(formatTokens(avg), ANSI.dim)} tokens`);
  }
  console.log(wrap('  Cost is not stored in transcripts: see the live status line.', ANSI.dim));
  console.log('');
}
