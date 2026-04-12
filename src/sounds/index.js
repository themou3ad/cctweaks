import { ANSI, wrap } from '../shared/ansi.js';
import { playSound, listAvailableSounds } from './player.js';
import { SOUND_EVENTS, getEventNames } from './events.js';
import { installSoundHooks, removeSoundHooks, areSoundHooksInstalled } from './hooks.js';
import { loadConfig, setConfig } from '../config/index.js';

export async function handlePlay(event) {
  const config = await loadConfig();
  const soundName = config.sounds?.events?.[event] || SOUND_EVENTS[event]?.defaultSound;
  if (!soundName) return;
  playSound(soundName, config.sounds?.volume ?? 0.3);
}

export async function handleSoundCommand(args) {
  const subcommand = args[0];

  switch (subcommand) {
    case 'on': {
      await installSoundHooks();
      await setConfig('sounds.enabled', true);
      console.log(wrap('Sound notifications enabled.', ANSI.green));
      console.log(wrap('Restart Claude Code for hooks to take effect.', ANSI.dim));

      const events = getEventNames();
      const config = await loadConfig();
      for (const event of events) {
        const sound = config.sounds?.events?.[event] || SOUND_EVENTS[event].defaultSound;
        console.log(`  ${wrap(event, ANSI.cyan)}: ${sound} — ${SOUND_EVENTS[event].description}`);
      }
      break;
    }

    case 'off': {
      await removeSoundHooks();
      await setConfig('sounds.enabled', false);
      console.log(wrap('Sound notifications disabled.', ANSI.yellow));
      break;
    }

    case 'set': {
      const event = args[1];
      const sound = args[2];
      if (!event || !sound) {
        console.error('Usage: ccTweaks sound set <event> <sound>');
        console.error(`Events: ${getEventNames().join(', ')}`);
        console.error(`Sounds: ${listAvailableSounds().join(', ')}`);
        process.exit(1);
      }
      if (!SOUND_EVENTS[event]) {
        console.error(wrap(`Unknown event "${event}". Available: ${getEventNames().join(', ')}`, ANSI.red));
        process.exit(1);
      }
      await setConfig(`sounds.events.${event}`, sound);
      console.log(wrap(`Sound for "${event}" set to "${sound}"`, ANSI.green));
      break;
    }

    case 'test': {
      console.log(wrap('Playing all configured sounds...\n', ANSI.bold));
      const config = await loadConfig();
      const events = getEventNames();
      for (const event of events) {
        const sound = config.sounds?.events?.[event] || SOUND_EVENTS[event].defaultSound;
        console.log(`  ${wrap(event, ANSI.cyan)}: ${sound}`);
        playSound(sound, config.sounds?.volume ?? 0.3);
        // Small delay between sounds
        await new Promise((r) => setTimeout(r, 1200));
      }
      console.log(wrap('\nDone.', ANSI.dim));
      break;
    }

    case 'list': {
      const sounds = listAvailableSounds();
      console.log(wrap('\nAvailable system sounds:\n', ANSI.bold));
      for (const s of sounds) {
        console.log(`  ${wrap(s, ANSI.cyan)}`);
      }

      const installed = await areSoundHooksInstalled();
      console.log(`\nHooks installed: ${installed ? wrap('yes', ANSI.green) : wrap('no', ANSI.dim)}`);
      break;
    }

    case 'status': {
      const installed = await areSoundHooksInstalled();
      const config = await loadConfig();
      console.log(`Enabled: ${config.sounds?.enabled ? wrap('yes', ANSI.green) : wrap('no', ANSI.dim)}`);
      console.log(`Hooks installed: ${installed ? wrap('yes', ANSI.green) : wrap('no', ANSI.dim)}`);
      console.log(`Volume: ${config.sounds?.volume ?? 0.3}`);
      break;
    }

    default:
      console.log('Usage: ccTweaks sound <on|off|set|test|list|status>');
      console.log(`Events: ${getEventNames().join(', ')}`);
  }
}
