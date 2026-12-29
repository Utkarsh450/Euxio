import { useEffect, useState } from 'react';

/** Lets several lines take turns. Starts again when the first line changes. */
export function useTurns(lines: readonly string[], every: number): string | undefined {
  const [turn, setTurn] = useState(0);
  const count = lines.length;
  useEffect(() => {
    if (count < 2) return undefined;
    const timer = setInterval(() => setTurn((now) => now + 1), every);
    return () => clearInterval(timer);
  }, [count, every]);
  return lines[turn % Math.max(1, count)];
}
