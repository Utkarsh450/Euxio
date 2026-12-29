import { expect, it } from 'vitest';
import { makeGoogleClient, profileFrom } from './google.client.ts';

const payload = {
  sub: '42',
  nonce: 'n',
  email: 'ada@example.com',
  email_verified: true,
  name: 'Ada',
  picture: 'https://example.com/ada.png',
};

it('reads the person out of the answer', () => {
  expect(profileFrom(payload, 'n')).toEqual({
    provider: 'google',
    providerUserId: '42',
    email: 'ada@example.com',
    name: 'Ada',
    avatarUrl: 'https://example.com/ada.png',
  });
  expect(profileFrom({ ...payload, name: '', picture: 'http://x.test' }, 'n')).toMatchObject({
    name: 'ada',
    avatarUrl: null,
  });
});

it('refuses another login and an email nobody checked', () => {
  expect(() => profileFrom(payload, 'other')).toThrow(/another login/);
  expect(() => profileFrom({ ...payload, email_verified: false }, 'n')).toThrow(/email_verified/);
  expect(() => profileFrom(undefined, 'n')).toThrow(/expected object/);
});

it('asks Google only for the name and the email, with protection against stolen codes', async () => {
  const google = makeGoogleClient({
    clientId: 'id',
    clientSecret: 'hidden',
    redirectUri: 'http://localhost:4100/auth/google/callback',
  });
  const { url, verifier } = await google.start({ state: 's', nonce: 'n' });
  const { origin, searchParams } = new URL(url);
  expect(origin).toBe('https://accounts.google.com');
  expect(Object.fromEntries(searchParams)).toMatchObject({
    scope: 'openid email profile',
    response_type: 'code',
    state: 's',
    nonce: 'n',
    code_challenge_method: 'S256',
    redirect_uri: 'http://localhost:4100/auth/google/callback',
  });
  expect(verifier.length).toBeGreaterThanOrEqual(43);
  expect(url).not.toContain('hidden');
  expect(url).not.toContain(verifier);
});
