import { afterEach, beforeEach, expect, it } from 'vitest';
import { makeTestApp, type TestApp } from '../../../tests/test-app.ts';

let test: TestApp;
beforeEach(async () => {
  test = await makeTestApp();
});
afterEach(async () => test.close());

it('says that it runs and that the database answers', async () => {
  const health = await test.app.inject('/health');
  expect(health.statusCode).toBe(200);
  expect(health.json()).toMatchObject({ status: 'ok' });
  const ready = await test.app.inject('/health/ready');
  expect(ready.json()).toEqual({ status: 'ok', database: true, cache: 'on' });
});

it('is not ready without the database, and does not say why', async () => {
  test.database.query = async () => {
    throw new Error('password is hunter2');
  };
  const ready = await test.app.inject('/health/ready');
  expect(ready.statusCode).toBe(503);
  expect(ready.json()).toEqual({ status: 'unavailable', database: false, cache: 'on' });
  expect((await test.app.inject('/health')).statusCode).toBe(200);
});

it('stays ready without the cache', async () => {
  await test.cacheStore.close();
  const ready = await test.app.inject('/health/ready');
  expect(ready.statusCode).toBe(200);
  expect(ready.json()).toEqual({ status: 'ok', database: true, cache: 'unavailable' });
});

it('answers unknown addresses in the usual shape, with safe headers', async () => {
  const response = await test.app.inject('/nothing');
  expect(response.statusCode).toBe(404);
  expect(response.json()).toMatchObject({ error: { code: 'not_found' } });
  expect(response.headers['x-content-type-options']).toBe('nosniff');
});
