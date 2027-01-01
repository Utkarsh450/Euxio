/** How much the last value differs from the first, as a number and in percent. */
export function changeOf(history: readonly number[]) {
  const [first = 0] = history;
  const now = history.at(-1) ?? 0;
  const gained = now - first;
  return { now, gained, percent: first > 0 ? (gained / first) * 100 : 0 };
}

export const signed = (value: number) =>
  `${value < 0 ? '−' : '+'}${Math.abs(value).toLocaleString('en-US')}`;
