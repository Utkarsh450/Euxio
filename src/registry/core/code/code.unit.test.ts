import { expect, it } from 'vitest';
import { codeParts } from './code.parts';

it('finds quotes and numbers, and leaves the rest and every character alone', () => {
  const command = `DELETE 214 FROM "a b" WHERE x < '2024-01-01'; -- don't stop v2 it's`;
  const parts = codeParts(command);
  expect(parts.map(({ text }) => text).join('')).toBe(command);
  expect(parts.filter(({ kind }) => kind !== 'plain')).toEqual([
    { text: '214', kind: 'number' },
    { text: '"a b"', kind: 'string' },
    { text: "'2024-01-01'", kind: 'string' },
  ]);
  expect(codeParts('')).toEqual([]);
});

it('tells names from values in JSON, also with escaped quotes', () => {
  const parts = codeParts('{ "say": "a \\"b\\"", "n": -1.5 }').filter(
    ({ kind }) => kind !== 'plain',
  );
  expect(parts).toEqual([
    { text: '"say"', kind: 'key' },
    { text: '"a \\"b\\""', kind: 'string' },
    { text: '"n"', kind: 'key' },
    { text: '-1.5', kind: 'number' },
  ]);
});

it('leaves very long code in one piece', () => {
  expect(codeParts('"a" '.repeat(10_000))).toHaveLength(1);
});
