/* Puts a backup in place of the database. Usage: pnpm --dir server restore <file> --replace <name of the database> */
import { parseArgs } from 'node:util';
import { restoreBackup } from '../src/backup/backup.ts';
import { toolEnv } from '../src/backup/backup.tools.ts';
import { makeLogger } from '../src/shared/logger.ts';

const logger = makeLogger({ level: 'info', json: false });
const url = process.env['DATABASE_URL'];
if (!url) throw new Error('Set DATABASE_URL in server/.env');

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { replace: { type: 'string' } },
});
const [file] = positionals;
const name = toolEnv(url)['PGDATABASE'];
if (!file || values.replace !== name) {
  logger.error(
    `This deletes everything that is in "${name}" now. To go on: restore <file> --replace ${name}`,
  );
  process.exitCode = 1;
} else {
  await restoreBackup({ url, file });
  logger.info(`"${name}" is now as it was in ${file}`);
}
