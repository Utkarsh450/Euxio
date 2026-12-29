/* Saves the database in a file and deletes backups older than two weeks. Usage: pnpm --dir server backup [folder] */
import path from 'node:path';
import { KEEP_DAYS, saveBackup } from '../src/backup/backup.ts';
import { makeLogger } from '../src/shared/logger.ts';

const logger = makeLogger({ level: 'info', json: false });
const url = process.env['DATABASE_URL'];
if (!url) throw new Error('Set DATABASE_URL in server/.env');

const folder = path.resolve(process.argv[2] ?? process.env['BACKUP_FOLDER'] ?? 'backups');
const { file, removed } = await saveBackup({ url, folder });
logger.info(`Saved and checked ${file}`);
if (removed.length > 0) logger.info(`Deleted ${removed.length} older than ${KEEP_DAYS} days`);
