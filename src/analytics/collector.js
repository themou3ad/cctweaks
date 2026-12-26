import { readdir } from 'node:fs/promises';
import { createReadStream, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { basename, join } from 'node:path';
import { homedir } from 'node:os';
import { isUserTurn } from '../statusline/transcript.js';

// Claude Code keeps one transcript per session in
// ~/.claude/projects/<encoded project path>/<session id>.jsonl (older versions
// used a conversations/ subfolder, still read). Transcripts carry tokens, not
// cost: the cost only reaches the live status line.
export function projectsDir() {
  return join(homedir(), '.claude', 'projects');
}

async function transcriptFiles() {
  const root = projectsDir();
  const files = [];
  if (!existsSync(root)) return files;
  for (const project of await readdir(root)) {
    for (const dir of [join(root, project), join(root, project, 'conversations')]) {
      let entries;
      try {
        entries = await readdir(dir);
      } catch {
        continue;
      }
      for (const name of entries) {
        if (name.endsWith('.jsonl')) files.push({ file: join(dir, name), project });
      }
    }
  }
  return files;
}

export async function collectSessions() {
  const sessions = [];
  for (const { file, project } of await transcriptFiles()) {
    try {
      const session = await parseTranscript(file, project);
      if (session) sessions.push(session);
    } catch {
      // skip unreadable transcripts
    }
  }
  return sessions.sort((a, b) => b.timestamp - a.timestamp);
}

export async function parseTranscript(filePath, project) {
  let turns = 0;
  let firstTimestamp = null;
  let lastTimestamp = null;
  let cwd = null;
  // One assistant reply is written as several entries sharing a message id,
  // each with the same usage: count each reply once.
  const usageById = new Map();
  let anonymous = 0;

  const rl = createInterface({ input: createReadStream(filePath, 'utf-8'), crlfDelay: Infinity });
  for await (const line of rl) {
    if (!line.trim()) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      continue;
    }
    if (entry.isSidechain) continue; // subagent traffic
    if (isUserTurn(entry)) turns++;
    if (!cwd && typeof entry.cwd === 'string') cwd = entry.cwd;
    if (entry.timestamp) {
      const ts = new Date(entry.timestamp).getTime();
      if (!Number.isNaN(ts)) {
        if (firstTimestamp === null || ts < firstTimestamp) firstTimestamp = ts;
        if (lastTimestamp === null || ts > lastTimestamp) lastTimestamp = ts;
      }
    }
    const usage = entry.type === 'assistant' ? entry.message?.usage : null;
    if (usage) usageById.set(entry.message.id ?? `anon-${anonymous++}`, usage);
  }

  if (firstTimestamp === null && turns === 0 && usageById.size === 0) return null;

  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  for (const usage of usageById.values()) {
    totalInputTokens += usage.input_tokens ?? 0;
    totalOutputTokens += usage.output_tokens ?? 0;
  }

  return {
    project: cwd ? basename(cwd) : project,
    file: filePath,
    turns,
    totalInputTokens,
    totalOutputTokens,
    totalTokens: totalInputTokens + totalOutputTokens,
    durationMs: firstTimestamp !== null ? lastTimestamp - firstTimestamp : 0,
    timestamp: firstTimestamp ?? 0,
    date: firstTimestamp !== null ? new Date(firstTimestamp).toISOString().slice(0, 10) : null,
  };
}
