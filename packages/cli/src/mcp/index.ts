import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { makeServer } from './mcp.server.ts';

/** Talks to a coding agent over the input and output of this process, until the agent leaves. */
export function serve(options: { command: string; version: string }): void {
  const handle = serveStdio(() => makeServer(options), {
    onerror: (error) => process.stderr.write(`${error.message}\n`),
  });
  process.once('SIGINT', () => void handle.close());
}
