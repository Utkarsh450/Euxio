import { spawn } from 'node:child_process';

/** The database for the Postgres tools. Not as an argument, because every program can read those. */
export function toolEnv(url: string): Record<string, string> {
  const { hostname, port, username, password, pathname, searchParams } = new URL(url);
  const sslmode = searchParams.get('sslmode');
  return {
    PGHOST: hostname.replaceAll(/^\[|\]$/g, '') || 'localhost',
    PGPORT: port || '5432',
    PGDATABASE: decodeURIComponent(pathname.slice(1)),
    ...(username && { PGUSER: decodeURIComponent(username) }),
    ...(password && { PGPASSWORD: decodeURIComponent(password) }),
    ...(sslmode && { PGSSLMODE: sslmode }),
  };
}

/** Runs one of the tools that come with Postgres, and throws with its own words when it fails. */
export async function runTool(name: string, words: string[], env: Record<string, string> = {}) {
  return new Promise<string>((resolve, reject) => {
    const tool = spawn(name, words, {
      env: { ...process.env, ...env },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    let problem = '';
    tool.stdout.setEncoding('utf8').on('data', (text: string) => (output += text));
    tool.stderr.setEncoding('utf8').on('data', (text: string) => (problem += text));
    tool.on('error', (cause) =>
      reject(new Error(`${name} did not start. Are the Postgres tools installed?`, { cause })),
    );
    tool.on('close', (code) =>
      code === 0
        ? resolve(output)
        : reject(new Error(`${name} failed: ${problem.trim() || `code ${code}`}`)),
    );
  });
}
