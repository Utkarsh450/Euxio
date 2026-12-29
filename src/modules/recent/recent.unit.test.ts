import { expect, it } from 'vitest';
import { parseRecent, visit } from './recent.list';

it('puts the last one first, once, and forgets the oldest', () => {
  expect(visit(['dock', 'toast'], 'toast')).toEqual(['toast', 'dock']);
  const many = Array.from({ length: 10 }, (_, at) => `c-${at}`);
  expect(visit(many, 'new')).toHaveLength(10);
  expect(visit(many, 'new')).not.toContain('c-9');
});

it.each([null, 'dock', {}, { slugs: 'dock' }])('reads broken data %j as nothing', (value) => {
  expect(parseRecent(value)).toEqual([]);
});

it('keeps only names, each once', () => {
  expect(parseRecent({ slugs: ['dock', 4, 'dock', null, 'toast'] })).toEqual(['dock', 'toast']);
});
