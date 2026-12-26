export const SOUND_EVENTS = {
  'task-complete': {
    hook: 'Stop',
    matcher: '*',
    description: 'When Claude finishes a task',
    defaultSound: 'Ping',
  },
  'question': {
    // Before the tool runs, so the sound plays when the question is asked
    hook: 'PreToolUse',
    matcher: 'AskUserQuestion',
    description: 'When Claude asks you a question',
    defaultSound: 'Glass',
  },
  'notification': {
    hook: 'Notification',
    matcher: '*',
    description: 'When Claude sends a notification',
    defaultSound: 'Bottle',
  },
};

export function getEventNames() {
  return Object.keys(SOUND_EVENTS);
}
