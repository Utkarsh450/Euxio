import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import cli from '../packages/cli/package.json' with { type: 'json' };
import { log, packCli, root, run } from './registry/commands.ts';

/** Packs our package the way npm would, installs every component into a new app, and builds it. */
const folder = await mkdtemp(path.join(tmpdir(), 'install-test-'));
const app = path.join(folder, 'fresh-app');

try {
  log('Packing our package, and creating a fresh app');
  const [file] = await Promise.all([
    packCli(folder),
    run(
      folder,
      'npm',
      'create',
      '--yes',
      'vite@latest',
      'fresh-app',
      '--',
      '--template',
      'react-ts',
    ),
  ]);
  await run(app, 'npm', 'install', 'tailwindcss@4', '@tailwindcss/vite@4');
  await Promise.all([
    writeFile(path.join(app, 'src/index.css'), "@import 'tailwindcss';\n"),
    writeFile(
      path.join(app, 'vite.config.ts'),
      `import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({ plugins: [tailwindcss(), react()] });
`,
    ),
  ]);

  log('Adding every component');
  const command = ['exec', '--yes', `--package=${file}`, '--', cli.name];
  await run(app, 'npm', ...command, 'add', '--all');
  const again = await run(app, 'npm', ...command, 'add', '--all', '--dry-run');
  if (again.includes('Would')) throw new Error(`The second time should change nothing:\n${again}`);

  const example = await readFile(path.join(root, 'scripts/registry/fresh-app.tsx.txt'), 'utf8');
  await writeFile(
    path.join(app, 'src/App.tsx'),
    example.replaceAll("'@/components/", "'./components/"),
  );
  log('Checking types and building');
  await run(app, 'npm', 'run', 'build');
  const assets = path.join(app, 'dist/assets');
  const sheet = (await readdir(assets)).find((sheetFile) => sheetFile.endsWith('.css')) ?? '';
  const css = await readFile(path.join(assets, sheet), 'utf8');
  for (const part of ['--muted-foreground:', '.bg-card', '.text-success']) {
    if (!css.includes(part)) throw new Error(`The built style sheet has no ${part}`);
  }
  const count = (await readdir(path.join(app, 'src/components'))).length - 1;
  log(`All ${count} components install and build`);
} finally {
  await rm(folder, { recursive: true, force: true });
}
