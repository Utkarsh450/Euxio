import { expect, it } from 'vitest';
import { hashToken, makeToken } from './sessions.token.ts';

it('makes long tokens that never repeat', () => {
  const tokens = Array.from({ length: 200 }, makeToken);
  expect(new Set(tokens).size).toBe(200);
  expect(tokens[0]).toMatch(/^[\w-]{43}$/);
});

it('keeps a hash of 32 bytes that does not contain the token', () => {
  const token = makeToken();
  expect(hashToken(token)).toHaveLength(32);
  expect(hashToken(token)).toEqual(hashToken(token));
  expect(hashToken(token).toString('base64url')).not.toBe(token);
});
