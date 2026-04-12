import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { platform } from 'node:os';

const SYSTEM_SOUNDS_DIR = '/System/Library/Sounds';

const SOUND_MAP = {
  Ping: 'Ping.aiff',
  Glass: 'Glass.aiff',
  Bottle: 'Bottle.aiff',
  Submarine: 'Submarine.aiff',
  Sonar: 'Sonar.aiff',
  Blow: 'Blow.aiff',
  Frog: 'Frog.aiff',
  Funk: 'Funk.aiff',
  Hero: 'Hero.aiff',
  Morse: 'Morse.aiff',
  Pop: 'Pop.aiff',
  Purr: 'Purr.aiff',
  Tink: 'Tink.aiff',
  Basso: 'Basso.aiff',
};

export function getSoundPath(name) {
  const filename = SOUND_MAP[name] || `${name}.aiff`;
  const fullPath = `${SYSTEM_SOUNDS_DIR}/${filename}`;
  if (existsSync(fullPath)) return fullPath;
  // Try as absolute path
  if (existsSync(name)) return name;
  return null;
}

export function listAvailableSounds() {
  return Object.keys(SOUND_MAP).filter((name) => {
    return existsSync(`${SYSTEM_SOUNDS_DIR}/${SOUND_MAP[name]}`);
  });
}

export function playSound(name, volume = 0.3) {
  const soundPath = getSoundPath(name);
  if (!soundPath) return;

  const os = platform();
  if (os === 'darwin') {
    // Fire and forget — don't block the hook
    const child = execFile('afplay', ['-v', String(volume), soundPath], { timeout: 5000 });
    child.unref();
  } else if (os === 'linux') {
    // Try paplay (PulseAudio) or aplay (ALSA)
    const child = execFile('paplay', [soundPath], { timeout: 5000 }, (err) => {
      if (err) execFile('aplay', [soundPath], { timeout: 5000 }).unref();
    });
    child.unref();
  }
}
