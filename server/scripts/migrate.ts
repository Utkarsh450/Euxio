/* Brings the database up to date. Usage: pnpm --dir server migrate */
import { connect } from '../src/database/database.ts';
import { migrate } from '../src/database/migrate.ts';
import { errorDetails, makeLogger } from '../src/shared/logger.ts';

const logger = makeLogger({ level: 'info', json: false });
const url = process.env['DATABASE_URL'];
if (!url) throw new Error('Set DATABASE_URL in server/.env');

const database = connect(url, (error) =>
  logger.error('Database connection lost', errorDetails(error)),
);
try {
  const names = await migrate(database);
  logger.info(names.length > 0 ? `Applied ${names.join(', ')}` : 'Already up to date');
} finally {
  await database.close();
}
