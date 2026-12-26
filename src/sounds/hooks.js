import { readSettings, updateSettings } from '../shared/claude.js';
import { SOUND_EVENTS } from './events.js';

const HOOK_TAG = 'ccTweaks-sound'; // only in entries written by older versions
const COMMAND_PREFIX = 'ccTweaks _play ';

// Our entries are recognized by their command: Claude Code's settings have no
// field for a tag of our own.
export function isSoundHook(entry) {
  return entry?._tag === HOOK_TAG
    || (Array.isArray(entry?.hooks) && entry.hooks.some((h) => typeof h?.command === 'string' && h.command.startsWith(COMMAND_PREFIX)));
}

function buildHookEntry(event) {
  const eventDef = SOUND_EVENTS[event];
  return {
    matcher: eventDef.matcher,
    hooks: [{
      type: 'command',
      command: `${COMMAND_PREFIX}${event}`,
      timeout: 5,
    }],
  };
}

export async function installSoundHooks(scope = 'global') {
  await updateSettings((settings) => {
    settings.hooks = settings.hooks || {};

    // Ours first leave every event, in case one moved to another hook
    for (const hookEvent of Object.keys(settings.hooks)) {
      if (Array.isArray(settings.hooks[hookEvent])) {
        settings.hooks[hookEvent] = settings.hooks[hookEvent].filter((h) => !isSoundHook(h));
        if (settings.hooks[hookEvent].length === 0) delete settings.hooks[hookEvent];
      }
    }

    for (const [event, def] of Object.entries(SOUND_EVENTS)) {
      const hookEvent = def.hook;
      settings.hooks[hookEvent] = settings.hooks[hookEvent] || [];

      // Remove existing ccTweaks hooks for this event
      settings.hooks[hookEvent] = settings.hooks[hookEvent].filter((h) => !isSoundHook(h));

      // Add fresh hook
      settings.hooks[hookEvent].push(buildHookEntry(event));
    }
  }, scope);
}

export async function removeSoundHooks(scope = 'global') {
  await updateSettings((settings) => {
    if (!settings.hooks) return;

    for (const hookEvent of Object.keys(settings.hooks)) {
      if (!Array.isArray(settings.hooks[hookEvent])) continue;
      settings.hooks[hookEvent] = settings.hooks[hookEvent].filter((h) => !isSoundHook(h));
      if (settings.hooks[hookEvent].length === 0) {
        delete settings.hooks[hookEvent];
      }
    }
    if (Object.keys(settings.hooks).length === 0) {
      delete settings.hooks;
    }
  }, scope);
}

export async function areSoundHooksInstalled(scope = 'global') {
  const settings = await readSettings(scope);
  if (!settings.hooks) return false;
  return Object.values(settings.hooks).some((entries) =>
    Array.isArray(entries) && entries.some(isSoundHook)
  );
}
