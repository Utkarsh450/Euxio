/* Lets a person review requests. They must have logged in once.
   Usage: pnpm --dir server make-admin name@example.com */
import { connect } from '../src/database/database.ts';
import { errorDetails, makeLogger } from '../src/shared/logger.ts';

const logger = makeLogger({ level: 'info', json: false });
const url = process.env['DATABASE_URL'];
const email = process.argv[2];
if (!url) throw new Error('Set DATABASE_URL in server/.env');
if (!email) throw new Error('Say who: pnpm --dir server make-admin name@example.com');

const database = connect(url, (error) =>
  logger.error('Database connection lost', errorDetails(error)),
);
try {
  const { rowCount } = await database.query(
    `update users set role = 'admin' where lower(email) = lower($1)`,
    [email],
  );
  if (rowCount) logger.info('Done. It counts within a minute.');
  else {
    logger.error('Nobody with this email has logged in yet');
    process.exitCode = 1;
  }
} finally {
  await database.close();
}
