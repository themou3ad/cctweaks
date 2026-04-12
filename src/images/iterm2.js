import { readFileSync, statSync } from 'node:fs';

export function displayImage(filePath, options = {}) {
  const { maxWidth = 40 } = options;

  try {
    const data = readFileSync(filePath);
    const base64 = data.toString('base64');
    const name = Buffer.from(filePath.split('/').pop()).toString('base64');
    const size = statSync(filePath).size;

    // iTerm2 inline image protocol
    // ESC ] 1337 ; File=[args] : base64data ST
    const args = [
      `name=${name}`,
      `size=${size}`,
      'inline=1',
      `width=${maxWidth}`,
      'preserveAspectRatio=1',
    ].join(';');

    process.stderr.write(`\x1b]1337;File=${args}:${base64}\x07\n`);
  } catch {
    // Silently fail
  }
}
