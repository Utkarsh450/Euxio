import { existsSync } from 'node:fs';
import { userInfo } from 'node:os';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'prisma/config';

const envFile = fileURLToPath(new URL('.env', import.meta.url));
// What is set already counts more than the file.
if (existsSync(envFile)) process.loadEnvFile(envFile);

/** Migrations need a connection of their own, not one that a pooler shares. */
const { DATABASE_URL_UNPOOLED: direct, DATABASE_URL: usual } = process.env;
const address = direct || usual || '';

/** A local database often has no user in its address. Unlike `pg`, Prisma does not fill it in. */
function withUser(value: string) {
  if (!URL.canParse(value)) return value;
  const url = new URL(value);
  url.username ||= process.env['PGUSER'] || userInfo().username;
  return url.href;
}

export default defineConfig({
  schema: 'prisma/schema',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: withUser(address) },
});
