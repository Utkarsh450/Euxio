import { expect, it } from 'vitest';
import own from '../../package.json' with { type: 'json' };
import root from '../../../../package.json' with { type: 'json' };
import { search } from './mcp.search.ts';

const entry = (name: string, description: string, keywords = '') => ({
  name,
  title: name.replaceAll('-', ' '),
  description,
  keywords,
});
const entries = [
  entry('dock', 'Icons that grow under the pointer'),
  entry('agent-approval', 'An agent asks before a risky step', 'confirm permission'),
  entry('agent-plan', 'Approve what an agent wants to do'),
];
const names = (query: string, limit = 10) => search(entries, query, limit).map(({ name }) => name);

it('puts the best match first', () => {
  expect(names('approval for an agent')).toEqual(['agent-approval', 'agent-plan']);
  expect(names('permissions')).toEqual(['agent-approval']);
});

it('ignores words that fit everything, and finds nothing when nothing fits', () => {
  expect(names('a React component with icons')).toEqual(['dock']);
  expect(names('spreadsheet')).toEqual([]);
});

it('lists the library without a query, up to the limit', () => {
  expect(names('', 2)).toEqual(['dock', 'agent-approval']);
});

it('ships the same packages that we test with', () => {
  const known: Record<string, string> = root.devDependencies;
  for (const [name, version] of Object.entries(own.dependencies)) expect(known[name]).toBe(version);
});
