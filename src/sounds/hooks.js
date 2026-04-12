import { readSettings, updateSettings } from '../shared/claude.js';
import { SOUND_EVENTS } from './events.js';

const HOOK_TAG = 'ccTweaks-sound';

function buildHookEntry(event) {
  const eventDef = SOUND_EVENTS[event];
  return {
    matcher: eventDef.matcher,
    hooks: [{
      type: 'command',
      command: `ccTweaks _play ${event}`,
      timeout: 5,
    }],
    _tag: HOOK_TAG,
  };
}

export async function installSoundHooks(scope = 'global') {
  await updateSettings((settings) => {
    settings.hooks = settings.hooks || {};

    for (const [event, def] of Object.entries(SOUND_EVENTS)) {
      const hookEvent = def.hook;
      settings.hooks[hookEvent] = settings.hooks[hookEvent] || [];

      // Remove existing ccTweaks hooks for this event
      settings.hooks[hookEvent] = settings.hooks[hookEvent].filter(
        (h) => h._tag !== HOOK_TAG
      );

      // Add fresh hook
      settings.hooks[hookEvent].push(buildHookEntry(event));
    }
  }, scope);
}

export async function removeSoundHooks(scope = 'global') {
  await updateSettings((settings) => {
    if (!settings.hooks) return;

    for (const hookEvent of Object.keys(settings.hooks)) {
      settings.hooks[hookEvent] = settings.hooks[hookEvent].filter(
        (h) => h._tag !== HOOK_TAG
      );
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
    entries.some((h) => h._tag === HOOK_TAG)
  );
}
