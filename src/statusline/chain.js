import { execFile } from 'node:child_process';

export function runChainedCommand(command, stdinData) {
  return new Promise((resolve) => {
    const child = execFile('sh', ['-c', command], { timeout: 3000 }, (err, stdout) => {
      if (err || !stdout) return resolve('');
      resolve(stdout.trim());
    });

    // Pass the same JSON stdin to the chained command
    try {
      child.stdin.write(JSON.stringify(stdinData));
      child.stdin.end();
    } catch {
      resolve('');
    }
  });
}
