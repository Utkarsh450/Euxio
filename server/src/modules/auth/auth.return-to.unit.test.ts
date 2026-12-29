import { expect, it } from 'vitest';
import { returnUrl, safePath } from './auth.return-to.ts';

const web = 'http://localhost:5180';

it.each([
  ['/components/dock?show=all#code', '/components/dock?show=all#code'],
  [undefined, '/'],
  ['', '/'],
  ['https://evil.example', '/'],
  ['//evil.example', '/'],
  ['/\\evil.example', '/'],
  ['/\t/evil.example', '/'],
  ['javascript:alert(1)', '/'],
])('turns %j into %s', (given, path) => {
  expect(safePath(given, web)).toBe(path);
});

it('adds the result and keeps the rest of the address', () => {
  expect(returnUrl('/saved?a=1#x', web, 'done')).toBe(`${web}/saved?a=1&login=done#x`);
});
