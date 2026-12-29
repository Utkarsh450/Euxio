import { connect } from 'node:net';
import type { InjectOptions } from 'fastify';
import { afterEach, expect, it } from 'vitest';
import { makeTestApp, type TestApp } from '../../tests/test-app.ts';
import { makeTestCache } from '../../tests/test-cache.ts';
import { testEnv, webOrigin } from '../../tests/test-env.ts';

const open: TestApp[] = [];
const start = async (...options: Parameters<typeof makeTestApp>) => {
  const test = await makeTestApp(...options);
  open.push(test);
  return test;
};
afterEach(async () => {
  await Promise.all(open.splice(0).map(async (test) => test.close()));
});

type Ask = string | InjectOptions;
/** How often each status came back. */
async function askOften({ app }: TestApp, times: number, ask: Ask) {
  const answers = await Promise.all(Array.from({ length: times }, async () => app.inject(ask)));
  const statuses = answers.map(({ statusCode }) => statusCode);
  return (status: number) => statuses.filter((one) => one === status).length;
}
const from = (visitor: string, remoteAddress = '10.0.0.7') => ({
  url: '/auth/google',
  remoteAddress,
  headers: { 'x-forwarded-for': visitor },
});

it('gives every visitor behind the proxy of the host a limit of their own', async () => {
  const test = await start({ ...testEnv, trustedProxies: ['10.0.0.0/8'] });
  expect((await askOften(test, 25, from('203.0.113.1')))(429)).toBe(5);
  expect((await askOften(test, 20, from('203.0.113.2')))(429)).toBe(0);
});

it('counts proxies whose addresses change, and believes no more of them', async () => {
  const test = await start({ ...testEnv, trustedProxies: 2 });
  // The visitor, then the first proxy. The second one is the sender itself.
  expect((await askOften(test, 25, from('203.0.113.1, 192.0.2.7')))(429)).toBe(5);
  expect((await askOften(test, 20, from('203.0.113.2, 192.0.2.8')))(429)).toBe(0);
  expect((await askOften(test, 5, from('198.51.100.1, 203.0.113.1, 192.0.2.7')))(429)).toBe(5);
});

it('does not believe a visitor who names another address', async () => {
  const test = await start({ ...testEnv, trustedProxies: ['10.0.0.0/8'] });
  const answers = await Promise.all(
    Array.from({ length: 25 }, async (_, at) =>
      test.app.inject(from(`198.51.100.${at}, 203.0.113.1`)),
    ),
  );
  // The proxy adds the real address at the end. What stood before it was made up.
  expect(answers.filter(({ statusCode }) => statusCode === 429)).toHaveLength(5);
  const direct = await Promise.all(
    Array.from({ length: 25 }, async (_, at) =>
      test.app.inject(from(`198.51.100.${at}`, '203.0.113.9')),
    ),
  );
  expect(direct.filter(({ statusCode }) => statusCode === 429)).toHaveLength(5);
});

const passedOn = (visitor: string, secret: string) => ({
  url: '/auth/google',
  headers: { 'x-vercel-forwarded-for': visitor, 'x-proxy-secret': secret },
});

it('believes the host of the website about a visitor, but nobody without its secret', async () => {
  const proxySecret = 'only-for-tests-only-for-tests-only-for-tests';
  const test = await start({ ...testEnv, proxySecret });
  expect((await askOften(test, 25, passedOn('203.0.113.1', proxySecret)))(429)).toBe(5);
  expect((await askOften(test, 20, passedOn('2001:db8::2', proxySecret)))(429)).toBe(0);
  const pretending = await Promise.all(
    Array.from({ length: 25 }, async (_, at) =>
      test.app.inject(passedOn(`198.51.100.${at}`, 'a-guess')),
    ),
  );
  expect(pretending.filter(({ statusCode }) => statusCode === 429)).toHaveLength(5);
});

it('does not take just any text for an address', async () => {
  const proxySecret = 'only-for-tests-only-for-tests-only-for-tests';
  const test = await start({ ...testEnv, proxySecret });
  await askOften(test, 20, '/auth/google');
  expect((await test.app.inject(passedOn('someone', proxySecret))).statusCode).toBe(429);
});

it('believes nobody without a secret of its own', async () => {
  const test = await start();
  await askOften(test, 20, '/auth/google');
  expect((await test.app.inject(passedOn('203.0.113.1', ''))).statusCode).toBe(429);
});

it('counts together with other servers, and still after a restart', async () => {
  const redis = await makeTestCache();
  const first = await start(testEnv, redis);
  expect((await askOften(first, 15, '/auth/google'))(302)).toBe(15);
  const second = await start(testEnv, redis);
  const statuses = await askOften(second, 15, '/auth/google');
  expect([statuses(302), statuses(429)]).toEqual([5, 10]);
  await redis.store.close();
});

it('keeps a limit when Redis goes away', async () => {
  const test = await start();
  await test.cacheStore.close();
  const statuses = await askOften(test, 25, '/auth/google');
  expect([statuses(302), statuses(429)]).toEqual([20, 5]);
});

it.each([
  ['unknown addresses', { url: '/nope' }, 404],
  ['changes to unknown addresses', { method: 'POST', url: '/nope' }, 404],
  [
    'changes from other websites',
    { method: 'POST', url: '/auth/logout', headers: { origin: 'https://evil.example' } },
    403,
  ],
] as const)('slows down %s too', async (_, ask, usual) => {
  const statuses = await askOften(await start(), 210, ask);
  expect([statuses(usual), statuses(429)]).toEqual([200, 10]);
});

it('tells our website how long to wait', async () => {
  const test = await start();
  const ask = { url: '/auth/google', headers: { origin: webOrigin } };
  await askOften(test, 20, ask);
  const refused = await test.app.inject(ask);
  expect(refused.json()).toMatchObject({ error: { code: 'too_many_requests' } });
  expect(Number(refused.headers['retry-after'])).toBeGreaterThan(0);
  expect(refused.headers['access-control-allow-origin']).toBe(webOrigin);
});

/** Sends the beginning of a request and nothing more. Gives the answer and the seconds until the end. */
const sendSlowly = async (port: number, beginning: string) =>
  new Promise<{ answer: string; seconds: number }>((resolve, reject) => {
    const began = performance.now();
    let answer = '';
    const socket = connect(port, '127.0.0.1', () => socket.write(beginning));
    socket.on('data', (data) => (answer += data.toString()));
    socket.on('error', reject);
    socket.on('close', () => resolve({ answer, seconds: (performance.now() - began) / 1000 }));
  });

it('hangs up on visitors who never finish their request', async () => {
  const { app } = await start();
  await app.listen({ host: '127.0.0.1', port: 0 });
  const address = app.server.address();
  if (!address || typeof address === 'string') throw new Error('No port');
  const { port } = address;
  expect(app.server).toMatchObject({ headersTimeout: 10_000, requestTimeout: 120_000 });
  // The real times would make this test wait for two minutes.
  Object.assign(app.server, { headersTimeout: 500, requestTimeout: 1000 });
  const [head, body] = await Promise.all([
    sendSlowly(port, 'GET /health HTTP/1.1\r\nHost: here\r\n'),
    sendSlowly(
      port,
      `PATCH /saved HTTP/1.1\r\nHost: here\r\nOrigin: ${webOrigin}\r\nContent-Type: application/json\r\nContent-Length: 50\r\n\r\n{`,
    ),
  ]);
  expect(head.answer).toContain('408');
  expect(head.seconds).toBeLessThan(4.5);
  expect(body.answer).toContain('408');
  expect(body.seconds).toBeLessThan(4.5);
});
