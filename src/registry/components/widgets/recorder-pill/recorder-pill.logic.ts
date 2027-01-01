export const cells = 14;

/** Which cells light up, and how: most are fine, then loud, then too loud. */
export function cellOf(index: number, level: number) {
  const kind = index >= 12 ? 'hot' : index >= 10 ? 'loud' : 'fine';
  return { kind, on: index < Math.round(Math.min(1, Math.max(0, level)) * cells) } as const;
}
