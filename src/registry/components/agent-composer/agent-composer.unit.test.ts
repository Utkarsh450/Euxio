import { describe, expect, it } from 'vitest';
import { announce, isWelcome, obstacle, sizeText } from './agent-composer.logic';
import { findMentions, queryAt, search } from './agent-composer.mentions';
import type { ComposerAttachment } from './agent-composer.types';

const known = ['Ann', 'Anna', 'plan.tsx'].map((label) => ({ id: label, label }));
const names = (text: string) =>
  findMentions(text, known).map(({ start, end }) => text.slice(start, end));
const files = (...states: ComposerAttachment['status'][]): ComposerAttachment[] =>
  states.map((status, at) => ({ id: `${at}`, name: `${at}.pdf`, status }));

describe('mentions', () => {
  it('finds whole names only', () => {
    expect(names('@Anna and @Ann, see @plan.tsx.')).toEqual(['@Anna', '@Ann', '@plan.tsx']);
    expect(names('me@Ann.com @Annabel @ann @')).toEqual([]);
  });

  it('knows when people search', () => {
    expect(queryAt('Hi @An', 6)).toEqual({ start: 3, text: 'An' });
    expect(queryAt('@', 1)).toEqual({ start: 0, text: '' });
    expect(queryAt('(@b', 3)).toEqual({ start: 1, text: 'b' });
    expect(queryAt('Hi @An', 2)).toBeUndefined();
    expect(queryAt('me@An', 5)).toBeUndefined();
    expect(queryAt('@An go', 6)).toBeUndefined();
  });

  it('puts names that start with the search first', () => {
    const all = [
      { id: '1', label: 'Banner' },
      { id: '2', label: 'Zoe', hint: 'Analyst' },
      { id: '3', label: 'Anna' },
      { id: '4', label: 'Tom' },
    ];
    expect(search(all, 'an').map(({ label }) => label)).toEqual(['Anna', 'Banner', 'Zoe']);
    expect(search(all, '')).toHaveLength(4);
  });
});

describe('files', () => {
  it('writes sizes as people read them', () => {
    expect([0, 999, 1000, 18_400, 999_700, 1_240_000, 5e12].map(sizeText)).toEqual([
      '0 B',
      '999 B',
      '1 KB',
      '18 KB',
      '1 MB',
      '1.2 MB',
      '5000 GB',
    ]);
  });

  it('takes the same files as a file input', () => {
    const image = { name: 'A.PNG', type: 'image/png' };
    expect(isWelcome(image, 'image/*, .pdf')).toBe(true);
    expect(isWelcome(image, '.png')).toBe(true);
    expect(isWelcome(image, 'text/plain,.pdf')).toBe(false);
    expect(isWelcome(image)).toBe(true);
  });
});

it('says what stands in the way', () => {
  expect(obstacle('Hello', files('done'), 5)).toBeUndefined();
  expect(obstacle('Hello!', [], 5)).toBe('1 character too long');
  expect(obstacle('', files('running', 'failed'), undefined)).toBe('1 file failed');
  expect(obstacle('', files('running', 'running'), undefined)).toBe('Adding 2 files');
});

it('says the most important thing, and no percent', () => {
  expect(announce({ status: 'running', error: undefined, attachments: files('done') })).toBe(
    'The agent is working',
  );
  expect(announce({ status: 'failed', error: 'Offline', attachments: [] })).toBe(
    'Not sent. Offline',
  );
  expect(announce({ status: undefined, error: undefined, attachments: files('running') })).toBe(
    'Adding files',
  );
  expect(announce({ status: undefined, error: undefined, attachments: [] })).toBe('');
});
