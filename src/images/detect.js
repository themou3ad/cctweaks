export function detectTerminal() {
  const env = process.env;

  if (env.TERM_PROGRAM === 'iTerm.app') return 'iterm2';
  if (env.TERM_PROGRAM === 'WezTerm') return 'iterm2'; // WezTerm supports iTerm2 protocol
  if (env.KITTY_WINDOW_ID) return 'kitty';
  if (env.TERM === 'xterm-kitty') return 'kitty';
  if (env.TERM_PROGRAM === 'vscode') return 'iterm2'; // VS Code terminal supports iTerm2

  return 'unsupported';
}

const IMAGE_EXTENSIONS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.bmp', '.tiff', '.tif', '.svg',
]);

export function isImagePath(filePath) {
  if (!filePath) return false;
  const ext = filePath.slice(filePath.lastIndexOf('.')).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}
