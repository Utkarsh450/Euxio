import type { Queryable } from '../src/database/database.ts';

/** Removes everyone and all they did. Our own picks came with the tables, so they stay: `truncate` would take them too. */
export async function emptyDatabase(db: Queryable) {
  await db.query('delete from users');
  await db.query('delete from inspiration_views');
  await db.query('delete from error_reports');
  await db.query('update inspirations set likes = 0, views = 0');
}
