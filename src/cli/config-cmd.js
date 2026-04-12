import { ANSI, wrap } from '../shared/ansi.js';
import { loadConfig, getConfig, setConfig, resetConfig, getConfigPath } from '../config/index.js';

export async function handleConfigCommand(args) {
  const subcommand = args[0];

  switch (subcommand) {
    case 'get': {
      if (args[1]) {
        const value = await getConfig(args[1]);
        console.log(JSON.stringify(value, null, 2));
      } else {
        const config = await loadConfig();
        console.log(JSON.stringify(config, null, 2));
      }
      break;
    }
    case 'set': {
      const [, key, ...rest] = args;
      if (!key) {
        console.error('Usage: ccTweaks config set <key> <value>');
        process.exit(1);
      }
      let value = rest.join(' ');
      // Try to parse as JSON
      try { value = JSON.parse(value); } catch { /* keep as string */ }
      await setConfig(key, value);
      console.log(wrap(`Set ${key} = ${JSON.stringify(value)}`, ANSI.green));
      break;
    }
    case 'reset': {
      await resetConfig();
      console.log(wrap('Config reset to defaults.', ANSI.green));
      break;
    }
    case 'path': {
      console.log(getConfigPath());
      break;
    }
    default:
      console.log(`Usage: ccTweaks config <get|set|reset|path> [key] [value]`);
      console.log(`Config file: ${getConfigPath()}`);
  }
}
