import { sql } from './sql.ts';

/** Removes everyone and all they did. Our own picks came with the tables, so they stay: `truncate` would take them too. */
export async function emptyDatabase() {
  await sql('delete from users');
  await sql('delete from inspiration_views');
  await sql('delete from error_reports');
  await sql('update inspirations set likes = 0, views = 0');
}
