import { brotliDecompressSync } from 'node:zlib';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { makeTestApp, type TestApp } from '../../tests/test-app.ts';
import { webOrigin } from '../../tests/test-env.ts';

let test: TestApp;
beforeEach(async () => {
  test = await makeTestApp();
});
afterEach(async () => test.close());

const save = async (count: number, encoding: string) => {
  const { session } = await test.login();
  return test.app.inject({
    method: 'PATCH',
    url: '/saved',
    headers: { origin: webOrigin, 'accept-encoding': encoding },
    cookies: { library_session: session ?? '' },
    payload: {
      changes: Array.from({ length: count }, (_, index) => ({
        slug: `item-${index}`,
        saved: true,
      })),
    },
  });
};

it('packs long answers with Brotli', async () => {
  const answer = await save(400, 'gzip, deflate, br');
  expect(answer.headers['content-encoding']).toBe('br');
  expect(answer.headers['vary']).toContain('accept-encoding');
  const text = brotliDecompressSync(answer.rawPayload).toString();
  expect(JSON.parse(text)).toMatchObject({ slugs: expect.arrayContaining(['item-399']) });
  expect(answer.rawPayload.length).toBeLessThan(text.length / 3);
});

it('leaves short answers alone, and browsers that ask for nothing', async () => {
  expect((await save(1, 'br')).headers['content-encoding']).toBeUndefined();
  expect((await save(400, 'identity')).headers['content-encoding']).toBeUndefined();
});
