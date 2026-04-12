export function parseArgs(argv) {
  const args = {
    command: null,
    subArgs: [],
    flags: {},
  };

  let i = 0;
  while (i < argv.length) {
    const arg = argv[i];

    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args.flags[key] = next;
        i += 2;
      } else {
        args.flags[key] = true;
        i++;
      }
    } else if (!args.command) {
      args.command = arg;
      i++;
    } else {
      args.subArgs.push(arg);
      i++;
    }
  }

  return args;
}
