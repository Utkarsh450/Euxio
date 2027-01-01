import type { Config } from '@react-router/dev/config';
import { findComponents } from './scripts/build/registry/find-components.ts';

export default {
  appDirectory: 'src/app',
  // No server: every page is written to static HTML at build time, one for each component.
  ssr: false,
  prerender: async ({ getStaticPaths }) => [
    ...new Set([
      ...getStaticPaths(),
      '/components',
      ...(await findComponents()).map(({ slug }) => `/components/${slug}`),
    ]),
  ],
} satisfies Config;
