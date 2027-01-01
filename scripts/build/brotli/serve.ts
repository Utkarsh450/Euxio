import { existsSync, readFileSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import type { Plugin } from 'vite';

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

/** The packed file for an address, or null when the usual way must answer. */
export function findPacked(root: string, address: string, accepts: string) {
  if (!/(^|[\s,])br(\s*;\s*q=(1|0?\.\d*[1-9]))?\s*(,|$)/.test(accepts)) return null;
  const path = URL.parse(address, 'http://localhost')?.pathname;
  if (!path) return null;
  let name: string;
  try {
    name = decodeURIComponent(path);
  } catch {
    return null;
  }
  const file = resolve(join(root, name.endsWith('/') ? `${name}index.html` : name));
  const type = types[extname(file)];
  if (!type || !file.startsWith(resolve(root) + sep) || !existsSync(`${file}.br`)) return null;
  return { file: `${file}.br`, type, lasting: name.startsWith('/assets/') };
}

/** `pnpm preview` sends the Brotli files of the build, like a real host does. */
export const serveBrotli = (): Plugin => ({
  name: 'serve-brotli',
  configurePreviewServer({ middlewares, config }) {
    const root = resolve(config.root, config.build.outDir);
    middlewares.use((request, response, next) => {
      const packed =
        request.method === 'GET'
          ? findPacked(
              root,
              request.url ?? '/',
              request.headers['accept-encoding']?.toString() ?? '',
            )
          : null;
      if (!packed) return next();
      response.setHeader('Content-Type', packed.type);
      response.setHeader('Content-Encoding', 'br');
      response.setHeader('Vary', 'Accept-Encoding');
      // The names in /assets change with their content, so browsers may keep them.
      response.setHeader(
        'Cache-Control',
        packed.lasting ? 'public, max-age=31536000, immutable' : 'no-cache',
      );
      return response.end(readFileSync(packed.file));
    });
  },
});
