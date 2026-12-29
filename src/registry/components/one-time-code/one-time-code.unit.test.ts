import { expect, it } from 'vitest';
import { toCode } from './one-time-code.digits';

it.each([
  ['123 456', '123456'],
  ['Code: 12-34', '1234'],
  ['1234567', '123456'],
  ['abc', ''],
])('turns %j into %j', (text, code) => {
  expect(toCode(text, 6)).toBe(code);
});
