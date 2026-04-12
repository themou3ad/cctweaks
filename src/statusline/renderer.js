export function render(segments, skin, stdout) {
  const parts = segments
    .filter((s) => s.display)
    .map((s) => s.display);

  if (parts.length === 0) return;

  const separator = skin.separator ?? ' \u2502 ';
  let line = parts.join(separator);

  if (typeof skin.wrapLine === 'function') {
    line = skin.wrapLine(line);
  }

  stdout.write(line);
}
