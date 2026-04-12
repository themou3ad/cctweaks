export function format(stats, skin, enabledStats) {
  const segments = [];

  for (const key of enabledStats) {
    if (typeof skin[key] !== 'function') continue;
    const display = skin[key](stats);
    if (display) {
      segments.push({ key, display });
    }
  }

  return segments;
}
