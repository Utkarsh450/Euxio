#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { Problem } from './problem.ts';
import { run } from './run.ts';

const manifest: { name: string; version: string } = JSON.parse(
  await readFile(new URL('../package.json', import.meta.url), 'utf8'),
);

try {
  await run(process.argv.slice(2), {
    folder: process.cwd(),
    command: manifest.name,
    version: manifest.version,
    say: (line) => process.stdout.write(`${line}\n`),
  });
} catch (error) {
  if (!(error instanceof Problem)) throw error;
  process.stderr.write(`✖ ${error.message}\n  ${error.hint}\n`);
  process.exitCode = 1;
}
