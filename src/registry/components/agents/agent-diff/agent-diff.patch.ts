export interface DiffLine {
  kind: 'added' | 'removed' | 'same' | 'gap';
  /** In the new file, or in the old one for a removed line. */
  number?: number;
  text: string;
  /** From where to where the line differs from the one it replaces. */
  mark?: readonly [from: number, to: number];
}

export interface Patch {
  lines: readonly DiffLine[];
  added: number;
  removed: number;
  /** A picture or something else that has no lines. */
  binary: boolean;
}

const HUNK = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@ ?(.*)$/;

/** Reads a unified diff. The numbers in "@@" say how many lines follow, so a line like "--- a" stays text. */
export function parsePatch(patch: string): Patch {
  const lines: DiffLine[] = [];
  let [oldAt, newAt, oldLeft, newLeft] = [0, 0, 0, 0];
  let binary = false;
  for (const raw of patch.split('\n')) {
    const row = raw.endsWith('\r') ? raw.slice(0, -1) : raw;
    if (oldLeft <= 0 && newLeft <= 0) {
      const hunk = HUNK.exec(row);
      if (hunk) {
        const [, oldStart, oldCount = '1', newStart, newCount = '1', name = ''] = hunk;
        const start = Number(newStart);
        // Nothing is left out before the first line of a file.
        if (lines.length > 0 || start > 1) lines.push({ kind: 'gap', text: name });
        [oldAt, newAt] = [Number(oldStart), start];
        [oldLeft, newLeft] = [Number(oldCount), Number(newCount)];
      } else if (/^(?:Binary files |GIT binary patch)/.test(row)) binary = true;
    } else if (row.startsWith('+')) {
      lines.push({ kind: 'added', number: newAt, text: row.slice(1) });
      newAt += 1;
      newLeft -= 1;
    } else if (row.startsWith('-')) {
      lines.push({ kind: 'removed', number: oldAt, text: row.slice(1) });
      oldAt += 1;
      oldLeft -= 1;
      // "\ No newline at end of file" is a note, not a line.
    } else if (!row.startsWith('\\')) {
      lines.push({ kind: 'same', number: newAt, text: row.slice(1) });
      oldAt += 1;
      newAt += 1;
      oldLeft -= 1;
      newLeft -= 1;
    }
  }
  const count = (kind: DiffLine['kind']) => lines.filter((line) => line.kind === kind).length;
  return { lines: markWords(lines), added: count('added'), removed: count('removed'), binary };
}

/** When as many lines go as come, each one replaces another, and only the difference is marked. */
function markWords(lines: readonly DiffLine[]): readonly DiffLine[] {
  const next = [...lines];
  let at = 0;
  while (at < next.length) {
    const start = at;
    while (next[at]?.kind === 'removed') at += 1;
    const middle = at;
    while (next[at]?.kind === 'added') at += 1;
    const size = middle - start;
    if (size > 0 && at - middle === size) {
      for (let step = 0; step < size; step += 1) {
        const before = next[start + step];
        const after = next[middle + step];
        const marks = before && after && difference(before.text, after.text);
        if (marks) {
          next[start + step] = { ...before, mark: marks[0] };
          next[middle + step] = { ...after, mark: marks[1] };
        }
      }
    }
    if (at === start) at += 1;
  }
  return next;
}

type Range = readonly [number, number];
const isWord = (letter: string | undefined) =>
  letter !== undefined && /[\p{L}\p{N}_\p{Cs}]/u.test(letter);

/** Where two lines differ, in whole words. Undefined when they have too little in common. */
export function difference(before: string, after: string): readonly [Range, Range] | undefined {
  const shorter = Math.min(before.length, after.length);
  let start = 0;
  while (start < shorter && before[start] === after[start]) start += 1;
  let end = 0;
  while (end < shorter - start && before.at(-1 - end) === after.at(-1 - end)) end += 1;
  while (start > 0 && isWord(before[start - 1]) && (isWord(before[start]) || isWord(after[start])))
    start -= 1;
  while (
    end > 0 &&
    isWord(before.at(-end)) &&
    (isWord(before.at(-end - 1)) || isWord(after.at(-end - 1)))
  )
    end -= 1;
  const common =
    before.slice(0, start).trim().length + before.slice(before.length - end).trim().length;
  if (common * 3 < Math.max(before.trim().length, after.trim().length)) return undefined;
  return [
    [start, before.length - end],
    [start, after.length - end],
  ];
}
