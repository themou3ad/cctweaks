import { ANSI, wrap } from '../shared/ansi.js';
import { loadConfig, setConfig } from '../config/index.js';
import { updateSettings } from '../shared/claude.js';
import { renderTemplate, getTemplateVars } from './templates.js';
import { parseStdin } from '../statusline/parser.js';

const HOOK_TAG = 'ccTweaks-motd'; // only in entries written by older versions
const MOTD_COMMAND = 'ccTweaks _motd';

function isMotdHook(entry) {
  return entry?._tag === HOOK_TAG
    || (Array.isArray(entry?.hooks) && entry.hooks.some((h) => h?.command === MOTD_COMMAND));
}

export async function handleMotd() {
  const config = await loadConfig();
  if (!config.motd?.enabled || !config.motd?.template) return;

  let stdinData = {};
  try {
    stdinData = await parseStdin(process.stdin, 2000);
  } catch {
    // no stdin data is ok
  }

  const vars = getTemplateVars(stdinData);
  const message = renderTemplate(config.motd.template, vars);

  // Output as JSON for Claude Code to consume as systemMessage
  const output = JSON.stringify({ systemMessage: message });
  process.stdout.write(output);
}

export async function handleMotdCommand(args) {
  const subcommand = args[0];

  switch (subcommand) {
    case 'set': {
      const template = args.slice(1).join(' ');
      if (!template) {
        console.error('Usage: ccTweaks motd set <template>');
        console.log(wrap('\nAvailable variables:', ANSI.dim));
        console.log('  {{date}}, {{time}}, {{day}}, {{project}}, {{model}}, {{version}}');
        console.log(wrap('\nExample:', ANSI.dim));
        console.log('  ccTweaks motd set "Good {{day}}! Working on {{project}}"');
        return;
      }

      await setConfig('motd.enabled', true);
      await setConfig('motd.template', template);

      // Install SessionStart hook
      await updateSettings((settings) => {
        settings.hooks = settings.hooks || {};
        settings.hooks.SessionStart = settings.hooks.SessionStart || [];
        settings.hooks.SessionStart = settings.hooks.SessionStart.filter((h) => !isMotdHook(h));
        settings.hooks.SessionStart.push({
          matcher: '*',
          hooks: [{
            type: 'command',
            command: MOTD_COMMAND,
            timeout: 3,
          }],
        });
      });

      const vars = getTemplateVars({});
      const preview = renderTemplate(template, vars);
      console.log(wrap('MOTD enabled.', ANSI.green));
      console.log(`Preview: ${wrap(preview, ANSI.cyan)}`);
      console.log(wrap('Restart Claude Code to see it.', ANSI.dim));
      break;
    }

    case 'clear': {
      await setConfig('motd.enabled', false);
      await setConfig('motd.template', '');
      await updateSettings((settings) => {
        if (!settings.hooks?.SessionStart) return;
        settings.hooks.SessionStart = settings.hooks.SessionStart.filter((h) => !isMotdHook(h));
        if (settings.hooks.SessionStart.length === 0) delete settings.hooks.SessionStart;
        if (Object.keys(settings.hooks).length === 0) delete settings.hooks;
      });
      console.log(wrap('MOTD cleared.', ANSI.yellow));
      break;
    }

    case 'show': {
      const config = await loadConfig();
      if (!config.motd?.enabled || !config.motd?.template) {
        console.log(wrap('No MOTD configured.', ANSI.dim));
        return;
      }
      const vars = getTemplateVars({});
      const preview = renderTemplate(config.motd.template, vars);
      console.log(`Template: ${config.motd.template}`);
      console.log(`Preview:  ${wrap(preview, ANSI.cyan)}`);
      break;
    }

    default:
      console.log('Usage: ccTweaks motd <set|clear|show> [template]');
      console.log(wrap('\nVariables: {{date}}, {{time}}, {{day}}, {{project}}, {{model}}, {{version}}', ANSI.dim));
  }
}
