import { expect, it } from 'vitest';
import { parseCookieChoice } from './cookie-notice.config';

it.each(['accepted', 'declined'])('keeps %s', (value) => {
  expect(parseCookieChoice(value)).toBe(value);
});

it.each([undefined, null, true, 'yes', {}])('treats %s as undecided', (value) => {
  expect(parseCookieChoice(value)).toBeNull();
});
