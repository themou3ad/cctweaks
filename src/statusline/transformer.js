import { basename } from 'node:path';
import { countTurns } from './transcript.js';
import { gitBranch } from './git.js';

const AUTO_COMPACT_BUFFER_PCT = 16.5;

function normalizeContextPct(raw) {
  const remaining = raw?.context_window?.remaining_percentage ?? 100;
  const usable = Math.max(0, (remaining - AUTO_COMPACT_BUFFER_PCT) / (100 - AUTO_COMPACT_BUFFER_PCT) * 100);
  return Math.round(100 - usable);
}

export async function transform(raw, options = {}) {
  const ctx = raw?.context_window ?? {};
  const cost = raw?.cost ?? {};
  const ws = raw?.workspace ?? {};
  const rl = raw?.rate_limits ?? {};

  const stats = {
    modelName: raw?.model?.display_name ?? 'Claude',
    modelId: raw?.model?.id ?? '',

    contextUsedPct: normalizeContextPct(raw),
    contextRawPct: Math.round(ctx.used_percentage ?? 0),
    contextWindowSize: ctx.context_window_size ?? 200_000,
    totalInputTokens: ctx.total_input_tokens ?? 0,
    totalOutputTokens: ctx.total_output_tokens ?? 0,
    currentInputTokens: ctx.current_usage?.input_tokens ?? 0,
    currentOutputTokens: ctx.current_usage?.output_tokens ?? 0,
    cacheReadTokens: ctx.current_usage?.cache_read_input_tokens ?? 0,
    cacheCreationTokens: ctx.current_usage?.cache_creation_input_tokens ?? 0,

    costUsd: cost.total_cost_usd ?? 0,
    durationMs: cost.total_duration_ms ?? 0,
    apiDurationMs: cost.total_api_duration_ms ?? 0,
    linesAdded: cost.total_lines_added ?? 0,
    linesRemoved: cost.total_lines_removed ?? 0,

    turns: null,
    transcriptPath: raw?.transcript_path ?? null,

    sessionId: raw?.session_id ?? '',
    projectDir: ws.project_dir ? basename(ws.project_dir) : '',
    currentDir: ws.current_dir ? basename(ws.current_dir) : '',
    currentDirPath: ws.current_dir ?? raw?.cwd ?? '',
    branch: null,

    rateLimit5h: rl.five_hour ? {
      usedPct: Math.round(rl.five_hour.used_percentage ?? 0),
      resetsAt: rl.five_hour.resets_at ?? null,
    } : null,
    rateLimit7d: rl.seven_day ? {
      usedPct: Math.round(rl.seven_day.used_percentage ?? 0),
      resetsAt: rl.seven_day.resets_at ?? null,
    } : null,

    version: raw?.version ?? '',
  };

  if (!stats.currentDir && stats.currentDirPath) stats.currentDir = basename(stats.currentDirPath);
  if (options.branch) stats.branch = gitBranch(stats.currentDirPath);

  if (options.countTurns && stats.transcriptPath) {
    stats.turns = await countTurns(stats.transcriptPath);
  }

  return stats;
}
