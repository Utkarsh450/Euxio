export function trendOf(history: readonly number[]) {
  const now = history.at(-1) ?? 0;
  const before = history[0] ?? now;
  const change = Math.round((now - before) * 10) / 10;
  if (change === 0) return { now, change, words: 'No change', way: 'flat' } as const;
  return change > 0
    ? ({ now, change, words: `Up ${change} points`, way: 'up' } as const)
    : ({ now, change, words: `Down ${-change} points`, way: 'down' } as const);
}
