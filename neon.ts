import { defineConfig } from '@neon/config/v1';

/** Where the website lives. It passes `/api` on to the function, so both share one login cookie. */
const website = 'https://euxio.vercel.app';

/** Read from the file behind `--env` while deploying. Without one of them, nothing is changed. */
const secret = (name: string) => ({ value: process.env[name], required: true }) as const;

export default defineConfig({
  auth: true,
  functions: {
    api: {
      name: 'Euxio server',
      source: './server/src/function.ts',
      env: {
        NODE_ENV: 'production',
        WEB_ORIGINS: website,
        GOOGLE_REDIRECT_URI: `${website}/api/auth/google/callback`,
        TRUSTED_PROXIES: 'hops:2',
        DESIGN_UPLOADS: 'off',
        // Every copy of the function has its own, and many can run at once.
        DATABASE_CONNECTIONS: '5',
        GOOGLE_CLIENT_ID: secret('GOOGLE_CLIENT_ID'),
        GOOGLE_CLIENT_SECRET: secret('GOOGLE_CLIENT_SECRET'),
        COOKIE_SECRET: secret('LIVE_COOKIE_SECRET'),
        // The same value as PROXY_SECRET of the website on Vercel.
        PROXY_SECRET: secret('LIVE_PROXY_SECRET'),
      },
    },
  },
  // Copies of the database for trying things out go away by themselves.
  branch: ({ isDefault, exists }) => (isDefault || exists ? {} : { ttl: '7d' }),
});
