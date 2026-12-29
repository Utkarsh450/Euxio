import { expect, it } from 'vitest';
import { readEnv } from './env.ts';

const good = {
  WEB_ORIGINS: 'http://localhost:5180/, http://localhost:5173',
  DATABASE_URL: 'postgresql://localhost:5432/library',
  GOOGLE_CLIENT_ID: 'id',
  GOOGLE_CLIENT_SECRET: 'very-secret-value',
  GOOGLE_REDIRECT_URI: 'http://localhost:4100/auth/google/callback',
  COOKIE_SECRET: 'x'.repeat(32),
};

it('reads the settings and fills in the rest', () => {
  const env = readEnv(good);
  expect(env).toMatchObject({ port: 4100, host: 'localhost', isProduction: false });
  expect(env.webOrigins).toEqual(['http://localhost:5180', 'http://localhost:5173']);
  expect(env.webOrigin).toBe('http://localhost:5180');
});

const readWrong = () => readEnv({ ...good, PORT: 'abc', COOKIE_SECRET: 'too-short' });

it('names what is wrong, but never shows the value', () => {
  expect(readWrong).toThrow(/PORT[\s\S]*COOKIE_SECRET/);
  expect(readWrong).not.toThrow(/too-short/);
});

it('insists on https in production', () => {
  expect(() => readEnv({ ...good, NODE_ENV: 'production' })).toThrow(/https/);
});

const live = {
  ...good,
  NODE_ENV: 'production',
  GOOGLE_REDIRECT_URI: 'https://api.example.com/auth/google/callback',
};

it('wants to know the proxies in production', () => {
  expect(() => readEnv(live)).toThrow(/TRUSTED_PROXIES/);
  expect(readEnv({ ...live, TRUSTED_PROXIES: 'none' }).trustedProxies).toEqual([]);
  expect(
    readEnv({ ...live, TRUSTED_PROXIES: 'loopback, 10.0.0.0/8, fd00::/8, 192.0.2.4' })
      .trustedProxies,
  ).toEqual(['loopback', '10.0.0.0/8', 'fd00::/8', '192.0.2.4']);
  expect(readEnv({ ...live, TRUSTED_PROXIES: 'hops:2' }).trustedProxies).toBe(2);
});

it.each([
  'true',
  '1',
  '',
  'example.com',
  '0.0.0.0/0',
  '::/0',
  'none, 10.0.0.1',
  'hops:0',
  'hops:9',
])('does not take "%s" for a proxy', (value) => {
  expect(() => readEnv({ ...live, TRUSTED_PROXIES: value })).toThrow(/TRUSTED_PROXIES/);
});

it('takes a proxy secret only when nobody can guess it', () => {
  expect(readEnv(good).proxySecret).toBeNull();
  expect(readEnv({ ...good, PROXY_SECRET: 'y'.repeat(32) }).proxySecret).toHaveLength(32);
  // What Vercel sends while the setting is missing there.
  expect(() => readEnv({ ...good, PROXY_SECRET: '$PROXY_SECRET' })).toThrow(/PROXY_SECRET/);
});
