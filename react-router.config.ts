import { readdirSync } from 'node:fs';
import type { Config } from '@react-router/dev/config';

const components = readdirSync(new URL('src/registry/components/', import.meta.url), {
  withFileTypes: true,
}).filter((entry) => entry.isDirectory());

export default {
  appDirectory: 'src/app',
  // No server: every page is written to static HTML at build time, one for each component.
  ssr: false,
  prerender: ({ getStaticPaths }) => [
    ...new Set([
      ...getStaticPaths(),
      '/components',
      ...components.map(({ name }) => `/components/${name}`),
    ]),
  ],
} satisfies Config;
