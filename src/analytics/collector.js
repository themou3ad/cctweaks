import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { existsSync } from 'node:fs';

const CLAUDE_DIR = join(homedir(), '.claude');
const PROJECTS_DIR = join(CLAUDE_DIR, 'projects');

export async function collectSessions() {
  const sessions = [];

  if (!existsSync(PROJECTS_DIR)) return sessions;

  try {
    const projects = await readdir(PROJECTS_DIR);

    for (const project of projects) {
      const conversationsDir = join(PROJECTS_DIR, project, 'conversations');
      if (!existsSync(conversationsDir)) continue;

      const files = await readdir(conversationsDir);
      const jsonlFiles = files.filter((f) => f.endsWith('.jsonl'));

      for (const file of jsonlFiles) {
        const filePath = join(conversationsDir, file);
        try {
          const session = await parseTranscript(filePath, project);
          if (session) sessions.push(session);
        } catch {
          // skip broken transcripts
        }
      }
    }
  } catch {
    // skip if can't read
  }

  return sessions.sort((a, b) => b.timestamp - a.timestamp);
}

async function parseTranscript(filePath, project) {
  const content = await readFile(filePath, 'utf-8');
  const lines = content.split('\n').filter((l) => l.trim());

  if (lines.length === 0) return null;

  let turns = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let costUsd = 0;
  let firstTimestamp = null;
  let lastTimestamp = null;

  for (const line of lines) {
    try {
      const entry = JSON.parse(line);

      if (entry.type === 'user') turns++;

      if (entry.timestamp) {
        const ts = new Date(entry.timestamp).getTime();
        if (!firstTimestamp || ts < firstTimestamp) firstTimestamp = ts;
        if (!lastTimestamp || ts > lastTimestamp) lastTimestamp = ts;
      }

      // Extract cost/token info from summary entries
      if (entry.costUsd) costUsd = Math.max(costUsd, entry.costUsd);
      if (entry.totalInputTokens) totalInputTokens = Math.max(totalInputTokens, entry.totalInputTokens);
      if (entry.totalOutputTokens) totalOutputTokens = Math.max(totalOutputTokens, entry.totalOutputTokens);

      // Also check nested usage fields
      if (entry.message?.usage) {
        const usage = entry.message.usage;
        if (usage.input_tokens) totalInputTokens += usage.input_tokens;
        if (usage.output_tokens) totalOutputTokens += usage.output_tokens;
      }
    } catch {
      // skip malformed lines
    }
  }

  return {
    project: project.replace(/-/g, '/'),
    file: filePath,
    turns,
    totalInputTokens,
    totalOutputTokens,
    costUsd,
    durationMs: firstTimestamp && lastTimestamp ? lastTimestamp - firstTimestamp : 0,
    timestamp: firstTimestamp || Date.now(),
    date: firstTimestamp ? new Date(firstTimestamp).toISOString().slice(0, 10) : null,
  };
}
