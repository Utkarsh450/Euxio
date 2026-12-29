import { existsSync } from 'node:fs';
import { appendFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { buildLibrary } from '../tests/build-library.ts';
import { run } from './run.ts';

let app = '';
let said: string[] = [];
const at = (file: string) => path.join(app, file);
const read = (file: string) => readFile(at(file), 'utf8');
const go = (...words: string[]) =>
  run(words, { folder: app, command: 'ours', version: '1.2.3', say: (line) => said.push(line) });
const add = (...words: string[]) => go('add', ...words, '--no-install');

const uses = (...packages: string[]) =>
  writeFile(
    at('package.json'),
    JSON.stringify({ dependencies: Object.fromEntries(packages.map((name) => [name, '*'])) }),
  );

beforeAll(buildLibrary, 60_000);
beforeEach(async () => {
  said = [];
  app = await mkdtemp(path.join(tmpdir(), 'cli-'));
  await mkdir(at('src'));
  await writeFile(at('package.json'), JSON.stringify({ dependencies: { react: '^19.0.0' } }));
  await writeFile(at('src/index.css'), "@import 'tailwindcss';\n");
});
afterEach(() => rm(app, { recursive: true, force: true }));

describe('add', () => {
  it('brings the component, its shared code and the colors', async () => {
    await add('dock');
    expect(await read('src/components/dock/index.ts')).toContain('Dock');
    expect(existsSync(at('src/components/interaction-core/utils/cn.ts'))).toBe(true);
    expect(await read('src/components/interaction-core/theme.css')).toContain(
      'prefers-color-scheme',
    );
    expect(await read('src/index.css')).toContain(
      "@import './components/interaction-core/theme.css';",
    );
    const text = said.join('\n');
    expect(text).toContain('✔ dock is in src/components/dock');
    expect(text).toMatch(/Still needed: .*motion@/);
    expect(text).toContain("import { Dock } from './components/dock'");
  });

  it('changes nothing the second time', async () => {
    await add('dock');
    const css = await read('src/index.css');
    said = [];
    await add('dock', '--dry-run');
    // Only the packages, because this test never adds them.
    expect(said).toEqual([expect.stringMatching(/^Would add .*motion@/)]);
    expect(await read('src/index.css')).toBe(css);
  });

  it('never overwrites your changes, unless you ask', async () => {
    await add('dock');
    await appendFile(at('src/components/dock/index.ts'), '// mine\n');
    await rm(at('src/components/dock/dock.types.ts'));
    await add('dock');
    expect(await read('src/components/dock/index.ts')).toContain('// mine');
    expect(existsSync(at('src/components/dock/dock.types.ts'))).toBe(false);
    expect(said.join('\n')).toContain('dock has your own changes');
    await add('dock', '--overwrite');
    expect(await read('src/components/dock/index.ts')).not.toContain('// mine');
    expect(existsSync(at('src/components/dock/dock.types.ts'))).toBe(true);
  });

  it('updates an older file of ours', async () => {
    await add('dock');
    const file = 'src/components/dock/index.ts';
    const record = 'src/components/interaction-core/.installed.json';
    const { createHash } = await import('node:crypto');
    const old = '// an older version\n';
    await writeFile(at(file), old);
    const prints: Record<string, string> = JSON.parse(await read(record));
    prints['dock/index.ts'] = createHash('sha256').update(old).digest('hex').slice(0, 16);
    await writeFile(at(record), JSON.stringify(prints));
    await add('dock');
    expect(await read(file)).toContain('Dock');
  });

  it('uses the folder you choose, but only inside the project', async () => {
    await add('dock', 'toast', '--path', 'src/ui');
    expect(existsSync(at('src/ui/toast/index.ts'))).toBe(true);
    expect(await read('src/index.css')).toContain("'./ui/interaction-core/theme.css'");
    await expect(add('dock', '--path', '../elsewhere')).rejects.toThrow('inside your project');
  });

  it('touches nothing when it cannot finish', async () => {
    await expect(add('dcok')).rejects.toMatchObject({ hint: 'Did you mean "dock"?' });
    await expect(add()).rejects.toThrow('Which component?');
    await writeFile(at('src/index.css'), 'body {}\n');
    await expect(add('dock')).rejects.toThrow('Tailwind CSS 4');
    expect(existsSync(at('src/components'))).toBe(false);
  });
});

describe('other frameworks', () => {
  it.each([
    ['vue', 'dock/vue.js', "import { Dock } from './components/dock/vue'"],
    ['svelte', 'dock/svelte.js', 'use:dock'],
    ['@angular/core', 'interaction-core/angular.ts', '[component]="Dock"'],
    ['vite', 'interaction-core/mount/index.js', 'mount(Dock, element'],
  ])('finds out about %s, also after React is there', async (name, file, usage) => {
    await uses(name, ...(name === 'vite' ? [] : ['react']));
    await add('dock');
    expect(existsSync(at(`src/components/${file}`))).toBe(true);
    expect(await read('src/components/dock/dock.component.js')).not.toMatch(/interface |<\/\w+>/);
    expect(existsSync(at('src/components/dock/dock.component.d.ts'))).toBe(true);
    expect(said.join('\n')).toContain(usage);
    said = [];
    await add('dock', '--dry-run');
    expect(said.filter((line) => line.startsWith('Would write'))).toEqual([]);
  });

  it('brings types only to projects that check them', async () => {
    await uses('vue');
    await add('dock');
    expect(said.join('\n')).not.toContain('@types/react');
    await uses('vue', 'typescript');
    await add('dock');
    expect(said.join('\n')).toContain('@types/react');
  });

  it('gives a page without a build tool files that run as they are', async () => {
    await rm(at('package.json'));
    await add('dock');
    const script = await read('components/dock/dock.js');
    expect(script).not.toMatch(/from ?["'](?!\.)/);
    expect(existsSync(at('components/interaction-core/styles.css'))).toBe(true);
    expect(await read('src/index.css')).toBe("@import 'tailwindcss';\n");
    expect(said.join('\n')).not.toContain('Still needed');
  });

  it('knows a project without a framework again after React came along', async () => {
    await uses('vite');
    await add('dock');
    await uses('vite', 'react');
    said = [];
    await add('dock', '--dry-run');
    expect(said.filter((line) => line.startsWith('Would write'))).toEqual([]);
  });

  it('puts the files where Laravel keeps its scripts', async () => {
    await uses('laravel-vite-plugin');
    await rm(at('src'), { recursive: true });
    await writeFile(at('artisan'), '');
    await mkdir(at('resources/css'), { recursive: true });
    await mkdir(at('vendor/theirs'), { recursive: true });
    await writeFile(at('vendor/theirs/a.css'), "@import 'tailwindcss';\n");
    await writeFile(at('resources/css/app.css'), "@import 'tailwindcss';\n");
    await add('dock');
    expect(existsSync(at('resources/js/components/dock/dock.component.js'))).toBe(true);
    expect(await read('resources/css/app.css')).toContain(
      "'../js/components/interaction-core/theme.css'",
    );
    expect(await read('vendor/theirs/a.css')).toBe("@import 'tailwindcss';\n");
  });

  it('listens to your choice', async () => {
    await add('dock', '--framework', 'vue');
    expect(existsSync(at('src/components/dock/vue.js'))).toBe(true);
    await expect(add('dock', '--framework', 'ember')).rejects.toThrow('no framework "ember"');
  });
});

it('lists, helps and explains itself', async () => {
  await go('list', 'sand');
  expect(said.join('\n')).toContain('sand-text');
  await go('list', 'zzz');
  expect(said.at(-1)).toContain('Nothing about "zzz"');
  await go();
  expect(said.at(-1)).toContain('npx ours add <name...>');
  await go('--version');
  expect(said.at(-1)).toBe('1.2.3');
  await expect(go('remove')).rejects.toThrow('There is no "remove" here.');
  await expect(go('add', '--wrong')).rejects.toMatchObject({ hint: 'Try --help.' });
});
