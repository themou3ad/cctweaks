import { ANSI, wrap } from '../shared/ansi.js';
import { detectTerminal, isImagePath } from './detect.js';
import { displayImage as iterm2Display } from './iterm2.js';
import { displayImage as kittyDisplay } from './kitty.js';
import { loadConfig, setConfig } from '../config/index.js';
import { updateSettings } from '../shared/claude.js';
import { parseStdin } from '../statusline/parser.js';
import { basename } from 'node:path';

const HOOK_TAG = 'ccTweaks-images';

export async function handlePreviewImage() {
  const config = await loadConfig();
  if (!config.images?.enabled) return;

  try {
    const raw = await parseStdin(process.stdin, 3000);
    const filePath = raw?.tool_input?.file_path;

    if (!filePath || !isImagePath(filePath)) return;

    const terminal = detectTerminal();
    const options = { maxWidth: config.images?.maxWidth ?? 40 };

    switch (terminal) {
      case 'iterm2':
        iterm2Display(filePath, options);
        break;
      case 'kitty':
        kittyDisplay(filePath, options);
        break;
      default:
        // Fallback: just print info
        process.stderr.write(`[image: ${basename(filePath)}]\n`);
    }
  } catch {
    // Silently fail
  }
}

export async function handleImagesCommand(args) {
  const subcommand = args[0];

  switch (subcommand) {
    case 'on': {
      await setConfig('images.enabled', true);
      await updateSettings((settings) => {
        settings.hooks = settings.hooks || {};
        settings.hooks.PostToolUse = settings.hooks.PostToolUse || [];

        // Remove existing ccTweaks image hooks
        settings.hooks.PostToolUse = settings.hooks.PostToolUse.filter(
          (h) => h._tag !== HOOK_TAG
        );

        settings.hooks.PostToolUse.push({
          matcher: 'Read',
          hooks: [{
            type: 'command',
            command: 'ccTweaks _preview-image',
            timeout: 5,
          }],
          _tag: HOOK_TAG,
        });
      });

      const terminal = detectTerminal();
      console.log(wrap('Image preview enabled.', ANSI.green));
      console.log(`Terminal detected: ${wrap(terminal, ANSI.cyan)}`);
      if (terminal === 'unsupported') {
        console.log(wrap('Your terminal may not support inline images. Preview will show filename only.', ANSI.yellow));
      }
      console.log(wrap('Restart Claude Code for hooks to take effect.', ANSI.dim));
      break;
    }

    case 'off': {
      await setConfig('images.enabled', false);
      await updateSettings((settings) => {
        if (!settings.hooks?.PostToolUse) return;
        settings.hooks.PostToolUse = settings.hooks.PostToolUse.filter(
          (h) => h._tag !== HOOK_TAG
        );
        if (settings.hooks.PostToolUse.length === 0) delete settings.hooks.PostToolUse;
        if (Object.keys(settings.hooks).length === 0) delete settings.hooks;
      });
      console.log(wrap('Image preview disabled.', ANSI.yellow));
      break;
    }

    default:
      console.log('Usage: ccTweaks images <on|off>');
      const terminal = detectTerminal();
      console.log(`Terminal: ${wrap(terminal, ANSI.cyan)}`);
  }
}
