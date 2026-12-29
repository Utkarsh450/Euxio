/** Both ends are included, counted from 0. */
export interface ByteRange {
  from: number;
  to: number;
}

/**
 * Which part of a file a browser asks for. Safari plays no video without this. Returns null for the
 * whole file, also when we don't understand the question, and `outside` for a part that isn't there.
 */
export function readRange(header: string | undefined, size: number): ByteRange | 'outside' | null {
  const [, first = '', last = ''] = /^bytes=(\d*)-(\d*)$/.exec(header ?? '') ?? [];
  if (first === '' && last === '') return null;
  // Only one number, after the line: that many from the end.
  if (first === '') {
    return Number(last) === 0
      ? 'outside'
      : { from: Math.max(0, size - Number(last)), to: size - 1 };
  }
  const from = Number(first);
  const to = last === '' ? size - 1 : Math.min(Number(last), size - 1);
  if (from >= size) return 'outside';
  return to < from ? null : { from, to };
}
