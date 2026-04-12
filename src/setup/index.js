import { ANSI, wrap } from '../shared/ansi.js';
import { readSettings, updateSettings, getSettingsPath } from '../shared/claude.js';

export async function runSetup(flags = {}) {
  const scope = flags.project ? 'project' : 'global';
  const settingsPath = getSettingsPath(scope);
  const current = await readSettings(scope);

  // Check for existing statusLine
  if (current.statusLine && !flags.force) {
    console.log(wrap('\nExisting statusLine config found:', ANSI.yellow));
    console.log(`  command: ${current.statusLine.command}`);
    console.log(wrap('\nUse --force to overwrite, or manually edit:', ANSI.dim));
    console.log(`  ${settingsPath}\n`);
    return;
  }

  await updateSettings((settings) => {
    settings.statusLine = {
      type: 'command',
      command: 'ccTweaks',
    };
  }, scope);

  console.log(wrap('\nccTweaks configured successfully!', ANSI.bold, ANSI.green));
  console.log(`\n  Settings: ${settingsPath}`);
  console.log(`  StatusLine: ${wrap('ccTweaks', ANSI.cyan)}`);
  console.log(wrap('\n  Restart Claude Code to see the status line.\n', ANSI.dim));
}
