import { ANSI, wrap } from '../shared/ansi.js';

export function printHelp() {
  console.log(`
${wrap('ccTweaks', ANSI.bold, ANSI.cyan)} — Customization toolkit for Claude Code

${wrap('Usage:', ANSI.bold)}
  ccTweaks                              Status line mode (piped by Claude Code)
  ccTweaks setup                        Configure Claude Code to use ccTweaks
  ccTweaks skin <command> [name]        Manage skins/themes
  ccTweaks sound <command> [args]       Manage notification sounds
  ccTweaks analytics [type]             View session analytics
  ccTweaks images <on|off>              Toggle image preview in terminal
  ccTweaks monitor                      Show context monitor
  ccTweaks motd <command> [text]        Manage message of the day
  ccTweaks export <json|csv>            Export session stats
  ccTweaks config <get|set|reset> [k=v] Manage configuration

${wrap('Skin commands:', ANSI.bold)}
  skin list                             List available skins with preview
  skin apply <name>                     Set active skin
  skin create <name>                    Create a custom skin template
  skin export <name>                    Export skin as JSON
  skin import <file>                    Import skin from JSON file

${wrap('Sound commands:', ANSI.bold)}
  sound on                              Enable notification sounds
  sound off                             Disable notification sounds
  sound set <event> <sound>             Set sound for an event
  sound test                            Play all configured sounds
  sound list                            List available system sounds

${wrap('Flags:', ANSI.bold)}
  --skin <name>                         Override skin for this run
  --stats <list>                        Override stats (comma-separated)
  --help                                Show this help
  --version                             Show version
`);
}

export function printVersion() {
  const pkg = { version: '1.0.0' };
  console.log(`ccTweaks v${pkg.version}`);
}
