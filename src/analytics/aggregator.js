export function aggregateByDay(sessions) {
  const byDay = new Map();

  for (const session of sessions) {
    if (!session.date) continue;
    const existing = byDay.get(session.date) || {
      date: session.date,
      sessions: 0,
      turns: 0,
      totalTokens: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
      durationMs: 0,
    };

    existing.sessions++;
    existing.turns += session.turns;
    existing.totalTokens += session.totalTokens;
    existing.totalInputTokens += session.totalInputTokens;
    existing.totalOutputTokens += session.totalOutputTokens;
    existing.durationMs += session.durationMs;

    byDay.set(session.date, existing);
  }

  return [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date));
}

export function aggregateByProject(sessions) {
  const byProject = new Map();

  for (const session of sessions) {
    const key = session.project || 'unknown';
    const existing = byProject.get(key) || {
      project: key,
      sessions: 0,
      turns: 0,
      totalTokens: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
    };

    existing.sessions++;
    existing.turns += session.turns;
    existing.totalTokens += session.totalTokens;
    existing.totalInputTokens += session.totalInputTokens;
    existing.totalOutputTokens += session.totalOutputTokens;

    byProject.set(key, existing);
  }

  return [...byProject.values()].sort((a, b) => b.totalTokens - a.totalTokens);
}

export function aggregateTotals(sessions) {
  return sessions.reduce(
    (acc, s) => ({
      sessions: acc.sessions + 1,
      turns: acc.turns + s.turns,
      totalTokens: acc.totalTokens + s.totalTokens,
      totalInputTokens: acc.totalInputTokens + s.totalInputTokens,
      totalOutputTokens: acc.totalOutputTokens + s.totalOutputTokens,
      durationMs: acc.durationMs + s.durationMs,
    }),
    { sessions: 0, turns: 0, totalTokens: 0, totalInputTokens: 0, totalOutputTokens: 0, durationMs: 0 },
  );
}
