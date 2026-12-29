import { afterAll, beforeEach, expect, it } from 'vitest';
import { emptyDatabase } from '../../tests/empty-database.ts';
import { testDatabaseUrl } from '../../tests/test-env.ts';
import { connect } from './database.ts';
import { migrate } from './migrate.ts';

const database = connect(testDatabaseUrl, () => {});
beforeEach(async () => {
  await emptyDatabase(database);
});
afterAll(async () => database.close());

const add = async (email: string, name = 'Someone') =>
  database.query('insert into users (email, name) values ($1, $2)', [email, name]);

it('runs each migration only once', async () => {
  expect(await migrate(database)).toEqual([]);
});

it('takes everything back when a part of the work fails', async () => {
  const work = database.transaction(async (client) => {
    await client.query("insert into users (email, name) values ('a@b.co', 'A')");
    throw new Error('Stop');
  });
  await expect(work).rejects.toThrow('Stop');
  expect((await database.query('select 1 from users')).rowCount).toBe(0);
});

it('lets the database itself refuse wrong data', async () => {
  await add('ada@example.com');
  await expect(add('ADA@example.com')).rejects.toThrow(/users_email_key/);
  await expect(add('no-address')).rejects.toThrow(/check constraint/);
  await expect(add('b@example.com', '')).rejects.toThrow(/check constraint/);
  await expect(database.query("update users set role = 'king'")).rejects.toThrow(/role_check/);
});

it('notes when a person changed', async () => {
  await add('ada@example.com');
  await database.query("update users set name = 'Ada'");
  const { rows } = await database.query<{ changed: boolean }>(
    'select updated_at > created_at as changed from users',
  );
  expect(rows[0]?.changed).toBe(true);
});
