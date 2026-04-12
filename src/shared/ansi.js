export const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  italic: '\x1b[3m',
  underline: '\x1b[4m',
  blink: '\x1b[5m',
  inverse: '\x1b[7m',
  strikethrough: '\x1b[9m',

  // Foreground
  black: '\x1b[30m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',

  // Bright foreground
  brightBlack: '\x1b[90m',
  brightRed: '\x1b[91m',
  brightGreen: '\x1b[92m',
  brightYellow: '\x1b[93m',
  brightBlue: '\x1b[94m',
  brightMagenta: '\x1b[95m',
  brightCyan: '\x1b[96m',
  brightWhite: '\x1b[97m',

  // Background
  bgBlack: '\x1b[40m',
  bgRed: '\x1b[41m',
  bgGreen: '\x1b[42m',
  bgYellow: '\x1b[43m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  bgCyan: '\x1b[46m',
  bgWhite: '\x1b[47m',

  // 256-color helpers
  fg256: (n) => `\x1b[38;5;${n}m`,
  bg256: (n) => `\x1b[48;5;${n}m`,

  // RGB helpers
  fgRgb: (r, g, b) => `\x1b[38;2;${r};${g};${b}m`,
  bgRgb: (r, g, b) => `\x1b[48;2;${r};${g};${b}m`,
};

// Common named 256 colors
ANSI.orange = ANSI.fg256(208);
ANSI.pink = ANSI.fg256(213);
ANSI.purple = ANSI.fg256(141);
ANSI.teal = ANSI.fg256(43);
ANSI.lime = ANSI.fg256(154);
ANSI.coral = ANSI.fg256(209);
ANSI.sky = ANSI.fg256(117);

export function wrap(text, ...codes) {
  return codes.join('') + text + ANSI.reset;
}
