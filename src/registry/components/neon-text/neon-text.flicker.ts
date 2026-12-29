/** Light, and for how many milliseconds. */
export type Blink = readonly [light: number, lasts: number];

/** A tube never comes on at once: it stutters first. */
export function strike(random: () => number): Blink[] {
  const stutters = 2 + Math.floor(random() * 3);
  return [
    ...Array.from({ length: stutters }, (): Blink[] => [
      [0.55 + random() * 0.45, 30 + random() * 50],
      [0.08, 40 + random() * 110],
    ]).flat(),
    [1, 0],
  ];
}

/** A bad contact: a few short dips, then it is fine again. */
export function stutter(random: () => number): Blink[] {
  const dips = 1 + Math.floor(random() * 3);
  return [
    ...Array.from({ length: dips }, (): Blink[] => [
      [0.25 + random() * 0.3, 40 + random() * 60],
      [1, 40 + random() * 120],
    ]).flat(),
    [1, 0],
  ];
}
