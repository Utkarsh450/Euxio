import { expect, it } from 'vitest';
import { readUser } from './account.api';
import { loginUrl, takeResult } from './account.config';
import { windowPlace } from './account.window';

it('takes the result out of the address and leaves the rest', () => {
  expect(takeResult('?show=blocks&login=done')).toEqual({ result: 'done', search: '?show=blocks' });
  expect(takeResult('?login=failed')).toEqual({ result: 'failed', search: '' });
  expect(takeResult('?login=nonsense')).toEqual({ result: null, search: '' });
  expect(takeResult('')).toEqual({ result: null, search: '' });
});

it('sends the whole page along, safely packed', () => {
  const url = new URL(loginUrl('/components/dock?show=all#code'));
  expect(url.pathname).toBe('/auth/google');
  expect(url.searchParams.get('returnTo')).toBe('/components/dock?show=all#code');
});

it('accepts only an answer that is a person', () => {
  const user = { id: '1', name: 'Ada', email: 'ada@example.com', avatarUrl: null, isAdmin: false };
  expect(readUser({ user })).toEqual(user);
  expect(readUser({ user: { ...user, avatarUrl: 7 } })).toEqual(user);
  for (const answer of [null, 'text', {}, { user: null }, { user: { id: 1 } }]) {
    expect(readUser(answer)).toBeNull();
  }
});

it('opens the window at the top and in the middle of the browser', () => {
  expect(windowPlace({ screenX: 100, screenY: 20, outerWidth: 1480 })).toBe(
    'popup,width=480,height=640,left=600,top=100',
  );
});
