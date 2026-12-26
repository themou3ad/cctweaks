import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { existsSync } from 'node:fs';

// Claude Code writes more than the user's prompts as "user" entries in the
// transcript: every tool result, meta lines, the compaction summary, subagent
// (sidechain) traffic, and notices it injects itself. Only real prompts count
// as turns.
const INJECTED_PREFIXES = ['<task-notification>', '<local-command-', '<system-reminder>'];

function textOf(content) {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((part) => (part && part.type === 'text' ? part.text ?? '' : '')).join('');
  }
  return '';
}

export function isUserTurn(entry) {
  if (!entry || entry.type !== 'user') return false;
  if (entry.isMeta || entry.isCompactSummary || entry.isSidechain) return false;
  const content = entry.message?.content;
  if (Array.isArray(content) && content.some((part) => part?.type === 'tool_result')) return false;
  const text = textOf(content).trimStart();
  if (!text) return false;
  return !INJECTED_PREFIXES.some((prefix) => text.startsWith(prefix));
}

export async function countTurns(filePath) {
  if (!filePath || !existsSync(filePath)) return null;

  let turns = 0;
  try {
    const rl = createInterface({
      input: createReadStream(filePath, 'utf-8'),
      crlfDelay: Infinity,
    });

    for await (const line of rl) {
      if (!line.trim()) continue;
      try {
        if (isUserTurn(JSON.parse(line))) turns++;
      } catch {
        // skip malformed lines
      }
    }
  } catch {
    return null;
  }

  return turns;
}
