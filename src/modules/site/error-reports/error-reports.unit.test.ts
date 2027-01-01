import { expect, it } from 'vitest';
import { timeAgo, toReport } from './error-reports.logic';

it('describes a problem with its place in the code', () => {
  const error = new TypeError('x is not a function');
  expect(toReport(error, '/pricing')).toEqual({
    message: 'TypeError: x is not a function',
    stack: error.stack,
    path: '/pricing',
  });
  expect(toReport('oops', '/')).toEqual({ message: 'Thrown: oops', stack: null, path: '/' });
});

it('leaves out what is no fault of ours', () => {
  const fromExtension = new Error('Broken');
  fromExtension.stack = 'Error: Broken\n at chrome-extension://abc/content.js:1:1';
  const quiet = [
    'Script error.',
    'ResizeObserver loop completed with undelivered notifications.',
    new TypeError('Failed to fetch'),
    new DOMException('Stopped', 'AbortError'),
    fromExtension,
  ];
  expect(quiet.map((error) => toReport(error, '/'))).toEqual(quiet.map(() => null));
});

it('never sends more than the server takes', () => {
  const error = new Error('m'.repeat(5000));
  error.stack = 's'.repeat(20_000);
  const report = toReport(error, `/${'p'.repeat(500)}`);
  expect(report?.message).toHaveLength(2000);
  expect(report?.stack).toHaveLength(8000);
  expect(report?.path).toHaveLength(200);
});

it('says how long ago something was', () => {
  const now = Date.parse('2027-01-10T12:00:00Z');
  expect(timeAgo('2027-01-10T11:59:40Z', now)).toBe('just now');
  expect(timeAgo('2027-01-10T11:55:00Z', now)).toBe('5 minutes ago');
  expect(timeAgo('2027-01-08T12:00:00Z', now)).toBe('2 days ago');
  expect(timeAgo('2027-01-10T12:00:09Z', now)).toBe('just now');
});
