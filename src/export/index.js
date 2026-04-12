import { ANSI, wrap } from '../shared/ansi.js';
import { collectSessions } from '../analytics/collector.js';
import { aggregateTotals } from '../analytics/aggregator.js';

export async function handleExportCommand(args) {
  const format = args[0] || 'json';

  const sessions = await collectSessions();

  switch (format) {
    case 'json': {
      const totals = aggregateTotals(sessions);
      const output = {
        exported: new Date().toISOString(),
        totals,
        sessions: sessions.map((s) => ({
          project: s.project,
          date: s.date,
          turns: s.turns,
          costUsd: s.costUsd,
          totalInputTokens: s.totalInputTokens,
          totalOutputTokens: s.totalOutputTokens,
          durationMs: s.durationMs,
        })),
      };
      console.log(JSON.stringify(output, null, 2));
      break;
    }

    case 'csv': {
      console.log('date,project,turns,cost_usd,input_tokens,output_tokens,duration_ms');
      for (const s of sessions) {
        const row = [
          s.date || '',
          `"${s.project}"`,
          s.turns,
          s.costUsd.toFixed(4),
          s.totalInputTokens,
          s.totalOutputTokens,
          s.durationMs,
        ].join(',');
        console.log(row);
      }
      break;
    }

    default:
      console.log('Usage: ccTweaks export <json|csv>');
  }
}
