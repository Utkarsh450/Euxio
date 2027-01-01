import { describe, expect, it } from 'vitest';
import { announce, nameOf, reviewOf } from './agent-diff.logic';
import { difference, parsePatch } from './agent-diff.patch';
import type { DiffFile, DiffStatus } from './agent-diff.types';

const marked = (before: string, after: string) => {
  const found = difference(before, after);
  return found && [before.slice(...found[0]), after.slice(...found[1])];
};

const files = (...states: DiffStatus[]): DiffFile[] =>
  states.map((status, at) => ({
    id: `${at}`,
    path: `src/${at}.ts`,
    change: 'edited',
    patch: '',
    status,
  }));

const named = (change: DiffFile['change'], path: string) => nameOf({ change, path });

describe('reading a patch', () => {
  it('numbers every line, and skips what git writes above', () => {
    const { lines, added, removed } = parsePatch(
      [
        'diff --git a/x.ts b/x.ts',
        'index 1..2 100644',
        '--- a/x.ts',
        '+++ b/x.ts',
        '@@ -8,3 +8,4 @@ function a()',
        ' same',
        '-old',
        '+new',
        '+more',
        ' end',
        '@@ -40 +41 @@',
        '-x',
        '+y',
        '',
      ].join('\n'),
    );
    expect(lines.map(({ kind, number, text }) => [kind, number, text])).toEqual([
      ['gap', undefined, 'function a()'],
      ['same', 8, 'same'],
      ['removed', 9, 'old'],
      ['added', 9, 'new'],
      ['added', 10, 'more'],
      ['same', 11, 'end'],
      ['gap', undefined, ''],
      ['removed', 40, 'x'],
      ['added', 41, 'y'],
    ]);
    expect([added, removed]).toEqual([3, 2]);
  });

  it('keeps lines that look like a header, and drops the note about the last line', () => {
    const { lines } = parsePatch(
      '@@ -1,2 +1,2 @@\n--- title\n+++ title\n same\r\n\\ No newline at end of file\n',
    );
    expect(lines.map(({ kind, text }) => `${kind} ${text}`)).toEqual([
      'removed -- title',
      'added ++ title',
      'same same',
    ]);
  });

  it('knows files without lines', () => {
    expect(parsePatch('')).toEqual({ lines: [], added: 0, removed: 0, binary: false });
    expect(parsePatch('Binary files a/x.png and b/x.png differ').binary).toBe(true);
  });

  it('marks only what differs, in whole words', () => {
    expect(marked('<p>{price} per month</p>', '<p>{price} per person</p>')).toEqual([
      'month',
      'person',
    ]);
    expect(marked('const one = 1;', 'const one = 1; // ok')).toEqual(['', ' // ok']);
    expect(marked('Say 👍 to all', 'Say 👎 to all')).toEqual(['👍', '👎']);
    expect(marked('import a', 'return null')).toBeUndefined();
  });

  it('does not mark lines when more come than go', () => {
    const { lines } = parsePatch('@@ -1 +1,2 @@\n-const a = 1;\n+const a = 2;\n+const b = 1;\n');
    expect(lines.every(({ mark }) => mark === undefined)).toBe(true);
  });
});

describe('the review', () => {
  it('says what happened to a file, and where', () => {
    expect(named('edited', 'src/a/b.ts')).toEqual({ name: 'b.ts', place: 'src/a' });
    expect(named('added', 'src/a/b.ts').place).toBe('New in src/a');
    expect(named('removed', 'b.ts')).toEqual({ name: 'b.ts', place: 'Removed' });
    expect(nameOf({ change: 'renamed', path: 'b.ts', oldPath: 'a.ts' }).place).toBe('Was a.ts');
  });

  it('knows where it is', () => {
    expect(reviewOf(files('approved', 'waiting')).overall).toBe('waiting');
    expect(reviewOf(files('approved', 'approved')).overall).toBe('approved');
    expect(reviewOf(files('rejected')).overall).toBe('rejected');
    expect(reviewOf(files('approved', 'rejected')).words).toBe('1 approved, 1 rejected');
  });

  it('says it in one sentence', () => {
    expect(announce([])).toBe('No files changed');
    expect(announce(files('waiting', 'approved', 'waiting'))).toBe(
      '2 of 3 files need your approval',
    );
    const lost = files('waiting', 'waiting', 'waiting').map((file) => ({ ...file, error: 'Lost' }));
    expect(announce(lost)).toBe('Did not work: 0.ts, and 2 files more. Lost');
  });
});
