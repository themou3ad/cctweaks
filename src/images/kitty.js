import { readFileSync } from 'node:fs';

export function displayImage(filePath, options = {}) {
  try {
    const data = readFileSync(filePath);
    const base64 = data.toString('base64');

    // Kitty graphics protocol — chunked transmission
    // Each chunk max 4096 bytes of base64
    const CHUNK_SIZE = 4096;
    const chunks = [];
    for (let i = 0; i < base64.length; i += CHUNK_SIZE) {
      chunks.push(base64.slice(i, i + CHUNK_SIZE));
    }

    for (let i = 0; i < chunks.length; i++) {
      const isLast = i === chunks.length - 1;
      const m = isLast ? 0 : 1; // m=1 means more chunks coming
      if (i === 0) {
        // First chunk includes metadata
        process.stderr.write(`\x1b_Gf=100,a=T,m=${m};${chunks[i]}\x1b\\`);
      } else {
        process.stderr.write(`\x1b_Gm=${m};${chunks[i]}\x1b\\`);
      }
    }
    process.stderr.write('\n');
  } catch {
    // Silently fail
  }
}
