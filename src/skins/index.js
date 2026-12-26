import { ANSI, wrap } from '../shared/ansi.js';
import { getSkin, listSkins, hasSkin, isValidSkinName, customSkinsDir } from './registry.js';
import { loadConfig, setConfig, getConfigPath } from '../config/index.js';
import { readJSON, writeJSON, fileExists } from '../shared/fs.js';
import { join } from 'node:path';

const NAME_RULE = 'letters, digits, - and _ only';

// Mock stats for skin preview
const PREVIEW_STATS = {
  modelName: 'Opus 4.6',
  modelId: 'claude-opus-4-6',
  contextUsedPct: 42,
  contextRawPct: 42,
  contextWindowSize: 200_000,
  totalInputTokens: 84_000,
  totalOutputTokens: 12_000,
  currentInputTokens: 8500,
  currentOutputTokens: 1200,
  cacheReadTokens: 2000,
  cacheCreationTokens: 5000,
  costUsd: 0.34,
  durationMs: 750_000,
  apiDurationMs: 32_000,
  linesAdded: 156,
  linesRemoved: 23,
  turns: 8,
  transcriptPath: null,
  sessionId: 'preview',
  projectDir: 'my-project',
  currentDir: 'my-project',
  branch: 'main',
  rateLimit5h: { usedPct: 42, resetsAt: null },
  rateLimit7d: { usedPct: 18, resetsAt: null },
  version: '1.0.0',
};

export async function skinList() {
  const config = await loadConfig();
  const skins = listSkins();
  const stats = ['model', 'folder', 'branch', 'context', 'cost', 'duration', 'tokens', 'turns', 'rateLimit'];

  console.log(wrap('\nAvailable skins:\n', ANSI.bold));

  for (const skin of skins) {
    const active = skin.name === config.skin ? wrap(' (active)', ANSI.green) : '';
    const kind = skin.custom ? wrap(' (custom)', ANSI.dim) : '';
    console.log(wrap(`  ${skin.name}`, ANSI.bold, ANSI.cyan) + kind + active);

    // Render preview
    const parts = stats
      .filter((key) => typeof skin[key] === 'function')
      .map((key) => skin[key](PREVIEW_STATS))
      .filter(Boolean);

    const separator = skin.separator ?? ' \u2502 ';
    let line = parts.join(separator);
    if (typeof skin.wrapLine === 'function') line = skin.wrapLine(line);
    console.log(`  ${line}\n`);
  }
}

export async function skinApply(name) {
  if (!hasSkin(name)) {
    console.error(wrap(`Skin "${name}" not found. Run "ccTweaks skin list" to see available skins.`, ANSI.red));
    process.exit(1);
  }
  await setConfig('skin', name);
  console.log(wrap(`Skin set to "${name}"`, ANSI.green));
}

export async function skinCreate(name) {
  if (!isValidSkinName(name) || hasSkin(name)) {
    console.error(wrap(`Invalid or taken skin name "${name}" (${NAME_RULE}).`, ANSI.red));
    process.exit(1);
  }
  const templatePath = join(customSkinsDir(), `${name}.json`);
  if (fileExists(templatePath)) {
    console.error(wrap(`Skin "${name}" already exists at ${templatePath}`, ANSI.red));
    process.exit(1);
  }

  const template = {
    name,
    separator: ' \u2502 ',
    description: 'Custom skin created with ccTweaks',
  };

  await writeJSON(templatePath, template);
  console.log(wrap(`Skin template created at ${templatePath}`, ANSI.green));
  console.log(wrap('Edit its "separator", then: ccTweaks skin apply ' + name, ANSI.dim));
}

export async function skinExport(name) {
  const skin = getSkin(name);
  if (!skin) {
    console.error(wrap(`Skin "${name}" not found.`, ANSI.red));
    process.exit(1);
  }
  console.log(JSON.stringify({ name: skin.name, separator: skin.separator }, null, 2));
}

export async function skinImport(filePath) {
  const data = await readJSON(filePath);
  if (!data || !isValidSkinName(data.name)) {
    console.error(wrap(`Invalid skin file: it needs a "name" made of ${NAME_RULE}.`, ANSI.red));
    process.exit(1);
  }
  if (hasSkin(data.name) && !getSkin(data.name).custom) {
    console.error(wrap(`"${data.name}" is a built-in skin name.`, ANSI.red));
    process.exit(1);
  }
  // Only the fields a custom skin uses are copied
  const skin = { name: data.name, separator: typeof data.separator === 'string' ? data.separator : ' \u2502 ' };
  if (typeof data.description === 'string') skin.description = data.description;
  const destPath = join(customSkinsDir(), `${data.name}.json`);
  await writeJSON(destPath, skin);
  console.log(wrap(`Skin "${data.name}" imported to ${destPath}`, ANSI.green));
}

export async function handleSkinCommand(args) {
  const subcommand = args[0];
  const param = args[1];

  switch (subcommand) {
    case 'list': return skinList();
    case 'apply': return skinApply(param);
    case 'create': return skinCreate(param);
    case 'export': return skinExport(param);
    case 'import': return skinImport(param);
    default:
      console.log('Usage: ccTweaks skin <list|apply|create|export|import> [name]');
  }
}
