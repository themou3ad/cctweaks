export function parseStdin(stdin, timeoutMs = 3000) {
  return new Promise((resolve, reject) => {
    let data = '';
    const timeout = setTimeout(() => {
      stdin.destroy();
      reject(new Error('stdin timeout'));
    }, timeoutMs);

    stdin.setEncoding('utf-8');
    stdin.on('data', (chunk) => { data += chunk; });
    stdin.on('end', () => {
      clearTimeout(timeout);
      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error('invalid JSON'));
      }
    });
    stdin.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });
}
