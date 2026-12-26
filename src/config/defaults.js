export const DEFAULTS = {
  skin: 'default',
  stats: ['model', 'folder', 'branch', 'context', 'cost', 'duration', 'tokens', 'turns', 'rateLimit'],
  barWidth: 10,
  stdinTimeoutMs: 3000,
  autoCompactBufferPct: 16.5,
  chain: null, // previous statusLine command to run alongside ccTweaks
  sounds: {
    enabled: false,
    events: {
      'task-complete': 'Ping',
      'question': 'Glass',
      'notification': 'Bottle',
    },
    volume: 0.3,
  },

  monitor: {
    warnAt: 70,
    criticalAt: 85,
  },
  motd: {
    enabled: false,
    template: '',
  },
};
