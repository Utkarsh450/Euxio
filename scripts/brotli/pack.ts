import { readdir, readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants } from 'node:zlib';

const pack = promisify(brotliCompress);
/** Fonts and pictures are packed already. */
const textFiles = new Set([
  '.html',
  '.js',
  '.css',
  '.json',
  '.svg',
  '.txt',
  '.md',
  '.xml',
  '.data',
]);
const AT_ONCE = 4;

/** Writes `file.br` beside every text file it makes smaller. Returns the sizes before and after. */
export async function packFolder(folder: string) {
  const entries = await readdir(folder, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((entry) => entry.isFile() && textFiles.has(extname(entry.name)))
    .map((entry) => join(entry.parentPath, entry.name));
  const total = { files: 0, before: 0, after: 0 };

  async function work() {
    for (let file = files.pop(); file; file = files.pop()) {
      // oxlint-disable-next-line no-await-in-loop -- a few workers share one list
      const content = await readFile(file);
      // Nobody waits here, so it may take the time for the smallest result.
      // oxlint-disable-next-line no-await-in-loop
      const packed = await pack(content, {
        params: {
          [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY,
          [constants.BROTLI_PARAM_SIZE_HINT]: content.length,
        },
      });
      if (packed.length >= content.length) continue;
      // oxlint-disable-next-line no-await-in-loop
      await writeFile(`${file}.br`, packed);
      total.files += 1;
      total.before += content.length;
      total.after += packed.length;
    }
  }
  await Promise.all(Array.from({ length: AT_ONCE }, work));
  return total;
}
