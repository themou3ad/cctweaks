import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { existsSync } from 'node:fs';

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
        const entry = JSON.parse(line);
        if (entry.type === 'user') turns++;
      } catch {
        // skip malformed lines
      }
    }
  } catch {
    return null;
  }

  return turns;
}
