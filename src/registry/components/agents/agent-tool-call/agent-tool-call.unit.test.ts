import { expect, it } from 'vitest';
import { announce, durationText, fieldsOf, valueText } from './agent-tool-call.logic';

it.each([
  [0, '0 s'],
  [-1, '0 s'],
  [0.04, '<0.1 s'],
  [1.54, '1.5 s'],
  [9.97, '10 s'],
  [59.6, '1 m 0 s'],
  [75, '1 m 15 s'],
])('writes %d seconds as %s', (seconds, text) => {
  expect(durationText(seconds)).toBe(text);
});

it('shows text as it is and everything else as JSON', () => {
  expect(valueText('a\nb')).toBe('a\nb');
  expect(valueText({ a: 1 })).toBe('{\n  "a": 1\n}');
  expect(valueText(null)).toBe('null');
  expect(valueText(0)).toBe('0');
});

it('survives values that cannot be JSON', () => {
  const circle: Record<string, unknown> = {};
  circle['self'] = circle;
  expect(valueText(circle)).toBe('This value cannot be shown');
  expect(valueText(10n)).toBe('This value cannot be shown');
  expect(valueText(undefined)).toBe('undefined');
});

it('lists the fields of a plain object only', () => {
  expect(fieldsOf({ query: 'crm', years: [1] })).toEqual([
    ['query', 'crm'],
    ['years', '[\n  1\n]'],
  ]);
  for (const value of ['text', null, 3, [1], {}]) expect(fieldsOf(value)).toBeUndefined();
});

it('says changes of its state, and why it failed', () => {
  expect(announce({ name: 'read', status: 'queued' })).toBe('');
  expect(announce({ name: 'read', status: 'running', error: 'Old' })).toBe('read: Running');
  expect(announce({ name: 'read', status: 'failed', error: 'No answer' })).toBe(
    'read: Failed. No answer',
  );
});
