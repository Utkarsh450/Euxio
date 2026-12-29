import { afterAll, beforeEach, expect, it } from 'vitest';
import { emptyDatabase } from '../../tests/empty-database.ts';
import { sql } from '../../tests/sql.ts';
import { testDatabaseUrl } from '../../tests/test-env.ts';
import { connect } from './database.ts';

const database = connect(testDatabaseUrl, { onIdleError: () => {} });
beforeEach(async () => {
  await emptyDatabase();
});
afterAll(async () => database.$disconnect());

const add = async (email: string, name = 'Someone') =>
  sql('insert into users (email, name) values ($1, $2)', [email, name]);

it('takes everything back when a part of the work fails', async () => {
  const work = database.$transaction(async (db) => {
    await db.user.create({ data: { email: 'a@b.co', name: 'A' } });
    throw new Error('Stop');
  });
  await expect(work).rejects.toThrow('Stop');
  expect((await sql('select 1 from users')).rowCount).toBe(0);
});

it('lets the database itself refuse wrong data', async () => {
  await add('ada@example.com');
  await expect(add('ADA@example.com')).rejects.toThrow(/users_email_key/);
  await expect(add('no-address')).rejects.toThrow(/check constraint/);
  await expect(add('b@example.com', '')).rejects.toThrow(/check constraint/);
  await expect(sql("update users set role = 'king'")).rejects.toThrow(/role_check/);
});

it('notes when a person changed', async () => {
  await add('ada@example.com');
  await sql("update users set name = 'Ada'");
  const { rows } = await sql<{ changed: boolean }>(
    'select updated_at > created_at as changed from users',
  );
  expect(rows[0]?.changed).toBe(true);
});

it('keeps times exact, whatever the time zone of the computer', async () => {
  const now = new Date();
  await database.user.create({ data: { email: 'a@b.co', name: 'A', lastLoginAt: now } });
  const { rows } = await sql<{ off: number }>(
    'select abs(extract(epoch from now() - last_login_at))::float8 as off from users',
  );
  expect(rows[0]?.off).toBeLessThan(60);
  expect((await database.user.findFirstOrThrow()).lastLoginAt).toEqual(now);
});
