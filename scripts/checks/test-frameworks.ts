import { existsSync } from 'node:fs';
import { cp, mkdir, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';
import { checkAll, checkImports, checkPage } from './frameworks/check-page.ts';
import { projects, type FrameworkProject } from './frameworks/projects.ts';
import cli from '../../packages/cli/package.json' with { type: 'json' };
import { log, packCli, root, run } from '../build/registry/commands.ts';

/** `npx`, `pnpm dlx` and `bunx` all start the packed package the way they start one from npm. */
const starters = {
  npm: (file: string) => ['npm', 'exec', '--yes', `--package=${file}`, '--', cli.name],
  pnpm: (file: string) => ['pnpm', `--package=${file}`, 'dlx', cli.name],
  bun: (file: string) => ['bunx', `--package=${file}`, cli.name],
} as const;
/** The example app shows this many components. */
const SHOWN = 75;

const ourCommand = (file: string, manager: FrameworkProject['manager'] | 'npm' = 'npm') =>
  starters[manager](file);

/**
 * Installs every component into new Vue, Svelte, Angular, vanilla, Next.js and Laravel projects and into a plain
 * page, builds them with their own type checks, and uses them in Chrome.
 * `--keep <folder>` uses the projects in that folder again, and `--only vue,page` tries just those.
 */
const { values } = parseArgs({ options: { keep: { type: 'string' }, only: { type: 'string' } } });
const kept = values.keep;
const isWanted = (name: string) => !values.only || values.only.split(',').includes(name);
const wanted = projects.filter(({ name }) => isWanted(name));
const folder = kept ?? (await mkdtemp(path.join(tmpdir(), 'framework-test-')));

try {
  log('Creating the projects');
  for (const { name, create } of wanted) {
    // One at a time, because each of them installs a lot.
    // oxlint-disable-next-line no-await-in-loop
    if (!existsSync(path.join(folder, `${name}-app/node_modules/tailwindcss`)))
      await create(folder);
  }
  const packed = path.join(folder, `packed-${values.only ?? 'all'}`);
  await rm(packed, { recursive: true, force: true });
  await mkdir(packed, { recursive: true });
  const file = await packCli(packed);
  const [npm = '', ...command] = ourCommand(file);
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (const { name, built, fill, manager } of wanted) {
      const [start = '', ...ours] = ourCommand(file, manager);
      const app = path.join(folder, `${name}-app`);
      /* oxlint-disable no-await-in-loop -- a computer builds one project well, four badly */
      await fill(app);
      await run(app, start, ...ours, 'add', '--all');
      const again = await run(app, start, ...ours, 'add', '--all', '--dry-run');
      if (again.includes('Would')) throw new Error(`${name} changes again:\n${again}`);
      await run(app, manager ?? 'npm', 'run', 'build');
      await checkPage(browser, path.join(app, built));
      if (name === 'vanilla') await checkAll(browser, path.join(app, built), SHOWN);
      /* oxlint-enable no-await-in-loop */
      log(`✔ ${name}, with ${manager ?? 'npm'}`);
    }
    if (isWanted('page')) {
      const page = path.join(folder, 'page');
      await rm(page, { recursive: true, force: true });
      await mkdir(page);
      await run(page, npm, ...command, 'add', '--all');
      await cp(
        path.join(root, 'scripts/checks/frameworks/page.txt'),
        path.join(page, 'index.html'),
      );
      await checkPage(browser, page);
      const count = await checkImports(browser, page);
      log(`✔ page, and all ${count} components load in it`);
    }
  } finally {
    await browser.close();
  }
} finally {
  if (!kept) await rm(folder, { recursive: true, force: true });
}
