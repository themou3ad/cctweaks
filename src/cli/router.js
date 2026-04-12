import { parseArgs } from './args.js';
import { printHelp, printVersion } from './help.js';
import { runStatusLine } from '../statusline/index.js';
import { handleSkinCommand } from '../skins/index.js';

export async function route(argv) {
  const { command, subArgs, flags } = parseArgs(argv);

  if (flags.help) { printHelp(); return; }
  if (flags.version) { printVersion(); return; }

  // Internal commands (called by hooks)
  if (command === '_play') {
    const { handlePlay } = await import('../sounds/index.js');
    return handlePlay(subArgs[0]);
  }
  if (command === '_preview-image') {
    const { handlePreviewImage } = await import('../images/index.js');
    return handlePreviewImage();
  }
  if (command === '_motd') {
    const { handleMotd } = await import('../motd/index.js');
    return handleMotd();
  }

  switch (command) {
    case 'setup': {
      const { runSetup } = await import('../setup/index.js');
      return runSetup(flags);
    }
    case 'skin':
      return handleSkinCommand(subArgs);

    case 'sound': {
      const { handleSoundCommand } = await import('../sounds/index.js');
      return handleSoundCommand(subArgs);
    }
    case 'analytics': {
      const { handleAnalyticsCommand } = await import('../analytics/index.js');
      return handleAnalyticsCommand(subArgs);
    }
    case 'images': {
      const { handleImagesCommand } = await import('../images/index.js');
      return handleImagesCommand(subArgs);
    }
    case 'monitor': {
      const { handleMonitorCommand } = await import('../monitor/index.js');
      return handleMonitorCommand();
    }
    case 'motd': {
      const { handleMotdCommand } = await import('../motd/index.js');
      return handleMotdCommand(subArgs);
    }
    case 'export': {
      const { handleExportCommand } = await import('../export/index.js');
      return handleExportCommand(subArgs);
    }
    case 'config': {
      const { handleConfigCommand } = await import('./config-cmd.js');
      return handleConfigCommand(subArgs);
    }

    case null:
    case undefined:
      // No command = status line mode (stdin piped)
      return runStatusLine({
        stdin: process.stdin,
        stdout: process.stdout,
        skin: flags.skin,
        stats: flags.stats?.split(','),
      });

    default:
      console.error(`Unknown command: ${command}`);
      printHelp();
      process.exit(1);
  }
}
