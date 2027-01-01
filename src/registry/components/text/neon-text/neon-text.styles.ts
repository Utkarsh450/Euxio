/** The gas is almost white in its middle, and colors everything around it. */
export function lightOf(color: string, glow: number) {
  const em = (size: number) => `${(size * glow).toFixed(3)}em`;
  const shade = (part: number) =>
    `color-mix(in oklab, ${color} calc(var(--light) * ${part}%), transparent)`;
  return {
    color: `color-mix(in oklab, color-mix(in oklab, ${color} 28%, white) calc(var(--light) * 100%), color-mix(in oklab, ${color} 30%, #6b7280))`,
    textShadow: [
      `0 0 ${em(0.02)} ${shade(100)}`,
      `0 0 ${em(0.07)} ${shade(100)}`,
      `0 0 ${em(0.18)} ${shade(85)}`,
      `0 0 ${em(0.42)} ${shade(60)}`,
      `0 0 ${em(0.9)} ${shade(45)}`,
    ].join(', '),
  };
}

export const neonTextStyles = {
  root: 'inline-block select-none',
  word: 'inline-block whitespace-nowrap',
  letter: 'inline-block cursor-pointer hover:brightness-115',
} as const;
