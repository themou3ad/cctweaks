import { ANSI, wrap } from '../shared/ansi.js';
import { loadConfig } from '../config/index.js';
import { formatTokens } from '../shared/format.js';

export function getContextWarning(stats, config) {
  const warnAt = config?.monitor?.warnAt ?? 70;
  const criticalAt = config?.monitor?.criticalAt ?? 85;
  const pct = stats.contextUsedPct;

  if (pct >= criticalAt) {
    return wrap(`\u{1F6A8} Context ${pct}% — consider /compact`, ANSI.bold, ANSI.red, ANSI.blink);
  }
  if (pct >= warnAt) {
    return wrap(`\u26A0 Context ${pct}% — getting full`, ANSI.yellow);
  }
  return '';
}

export async function handleMonitorCommand() {
  const config = await loadConfig();

  console.log(wrap('\nContext Monitor Settings\n', ANSI.bold));
  console.log(`  Warning threshold:  ${wrap(`${config.monitor?.warnAt ?? 70}%`, ANSI.yellow)}`);
  console.log(`  Critical threshold: ${wrap(`${config.monitor?.criticalAt ?? 85}%`, ANSI.red)}`);
  console.log(wrap('\n  Warnings appear automatically in the status line.\n', ANSI.dim));
  console.log('  Configure with:');
  console.log(`    ${wrap('ccTweaks config set monitor.warnAt 60', ANSI.cyan)}`);
  console.log(`    ${wrap('ccTweaks config set monitor.criticalAt 80', ANSI.cyan)}`);
  console.log('');
}
