import { ANSI, wrap } from '../shared/ansi.js';
import { formatTokens } from '../shared/format.js';
import { collectSessions } from './collector.js';
import { aggregateByDay, aggregateByProject, aggregateTotals } from './aggregator.js';
import { renderBarChart, renderSummary } from './charts.js';

export async function handleAnalyticsCommand(args) {
  const subcommand = args[0] || 'history';

  console.log(wrap('Collecting session data...', ANSI.dim));
  const sessions = await collectSessions();

  if (sessions.length === 0) {
    console.log(wrap('\nNo session data found in ~/.claude/projects/', ANSI.yellow));
    return;
  }

  switch (subcommand) {
    case 'history': {
      const byDay = aggregateByDay(sessions);
      const last7 = byDay.slice(-7);
      renderBarChart(last7, {
        labelKey: 'date',
        valueKey: 'totalTokens',
        formatValue: formatTokens,
        title: 'Tokens per day (last 7 days, input + output without cache)',
      });
      const totals = aggregateTotals(sessions);
      renderSummary(totals);
      break;
    }

    case 'projects':
    case 'cost': { // old name kept
      const byProject = aggregateByProject(sessions);
      renderBarChart(byProject.slice(0, 10), {
        labelKey: 'project',
        valueKey: 'totalTokens',
        formatValue: formatTokens,
        title: 'Tokens by project (top 10)',
      });
      const totals = aggregateTotals(sessions);
      console.log(`\n  Total: ${wrap(formatTokens(totals.totalTokens), ANSI.bold, ANSI.brightYellow)} tokens\n`);
      break;
    }

    case 'session': {
      const recent = sessions.slice(0, 10);
      console.log(wrap('\nRecent sessions (last 10)\n', ANSI.bold));
      for (const s of recent) {
        const date = s.date || 'unknown';
        const tokens = formatTokens(s.totalTokens);
        const project = s.project.length > 30 ? s.project.slice(0, 27) + '...' : s.project;
        console.log(
          `  ${wrap(date, ANSI.dim)} ${wrap(project.padEnd(30), ANSI.cyan)} ${wrap(String(s.turns).padStart(3), ANSI.brightMagenta)} turns  ${wrap(tokens.padStart(8), ANSI.brightYellow)} tokens`
        );
      }
      console.log('');
      break;
    }

    default:
      console.log('Usage: ccTweaks analytics [history|projects|session]');
  }
}
