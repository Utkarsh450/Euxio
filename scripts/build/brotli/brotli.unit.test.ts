import { mkdtemp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { packFolder } from './pack';
import { findPacked } from './serve';

let root: string;
const page = '<p>Hello</p>'.repeat(200);
beforeEach(async () => {
  root = await mkdtemp(join(tmpdir(), 'brotli-'));
  await mkdir(join(root, 'assets'));
  await writeFile(join(root, 'index.html'), page);
  await writeFile(join(root, 'assets/app.js'), 'const a = 1;\n'.repeat(200));
  await writeFile(join(root, 'assets/tiny.js'), 'a');
  await writeFile(join(root, 'assets/photo.webp'), page);
});
afterEach(async () => rm(root, { recursive: true }));

it('packs text that gets smaller, and nothing else', async () => {
  const total = await packFolder(root);
  expect(total.files).toBe(2);
  expect(total.after).toBeLessThan(total.before / 10);
  expect((await readdir(join(root, 'assets'))).toSorted()).toEqual([
    'app.js',
    'app.js.br',
    'photo.webp',
    'tiny.js',
  ]);
  expect(brotliDecompressSync(await readFile(join(root, 'index.html.br'))).toString()).toBe(page);
});

it('finds the packed file only for browsers that can read it', async () => {
  await packFolder(root);
  expect(findPacked(root, '/?show=blocks', 'gzip, br')).toMatchObject({ lasting: false });
  expect(findPacked(root, '/assets/app.js', 'br;q=0.8')).toMatchObject({ lasting: true });
  for (const accepts of ['', 'gzip', 'br;q=0', 'brown']) {
    expect(findPacked(root, '/', accepts)).toBeNull();
  }
  for (const path of ['/missing.js', '/assets/tiny.js', '/%', '/..%2f..%2findex.html']) {
    expect(findPacked(root, path, 'br')).toBeNull();
  }
});
