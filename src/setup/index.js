import { ANSI, wrap } from '../shared/ansi.js';
import { readSettings, updateSettings, getSettingsPath } from '../shared/claude.js';
import { setConfig } from '../config/index.js';

export async function runSetup(flags = {}) {
  const scope = flags.project ? 'project' : 'global';
  const settingsPath = getSettingsPath(scope);
  const current = await readSettings(scope);
  const existingCommand = current.statusLine?.command;

  // Already configured with ccTweaks
  if (existingCommand === 'ccTweaks') {
    console.log(wrap('\nccTweaks is already configured!', ANSI.green));
    console.log(`  Settings: ${settingsPath}`);
    return;
  }

  // A project's own status line is not promoted to the global chain, which
  // runs in every session: it may come from a repository you just cloned.
  if (existingCommand && scope === 'project' && !flags.force) {
    console.log(wrap('\nThis project already has a statusLine:', ANSI.yellow));
    console.log(`    ${wrap(existingCommand, ANSI.dim)}`);
    console.log('  Not changed. Use --force to replace it with ccTweaks (it will not be chained).');
    console.log(`  Settings: ${settingsPath}\n`);
    return;
  }

  // Existing statusLine from something else
  if (existingCommand && !flags.force) {
    // Save the existing command as a chain, then replace with ccTweaks
    await setConfig('chain', existingCommand);

    await updateSettings((settings) => {
      settings.statusLine = {
        type: 'command',
        command: 'ccTweaks',
      };
    }, scope);

    console.log(wrap('\nccTweaks configured!', ANSI.bold, ANSI.green));
    console.log(`\n  Previous statusLine saved and chained:`);
    console.log(`    ${wrap(existingCommand, ANSI.dim)}`);
    console.log(`\n  Both will run together — previous output on top, ccTweaks below.`);
    console.log(`  Settings: ${settingsPath}`);
    console.log(wrap('\n  Restart Claude Code to see it.\n', ANSI.dim));
    return;
  }

  // No existing statusLine, or --force
  if (flags.force && existingCommand) {
    // Force = replace without chaining
    await setConfig('chain', null);
  }

  await updateSettings((settings) => {
    settings.statusLine = {
      type: 'command',
      command: 'ccTweaks',
    };
  }, scope);

  console.log(wrap('\nccTweaks configured!', ANSI.bold, ANSI.green));
  console.log(`\n  Settings: ${settingsPath}`);
  console.log(`  StatusLine: ${wrap('ccTweaks', ANSI.cyan)}`);
  console.log(wrap('\n  Restart Claude Code to see the status line.\n', ANSI.dim));
}
