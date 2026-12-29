import { contrastOf, hexOf, type Color } from '@/registry/core/color';

/** What a browser says about a text. Sizes are in pixels. */
export interface Reading {
  family: string;
  size: number;
  /** Null when the browser decides, as with `line-height: normal`. */
  line: number | null;
  weight: number;
  spacing: number;
  color: Color;
  /** Null when a picture or a gradient is behind the text. */
  ground: Color | null;
}

const tidy = (value: number, digits = 2) => String(Number(value.toFixed(digits)));

/** Fonts of the system have names nobody knows. */
export function familyName(family: string): string {
  const first = (family.split(',')[0] ?? '').trim().replaceAll(/["']/g, '');
  if (/^(-apple-system|blinkmacsystemfont|system-ui|ui-sans-serif)$/i.test(first)) return 'System';
  if (/^ui-monospace$/i.test(first)) return 'System mono';
  if (/^ui-serif$/i.test(first)) return 'System serif';
  return first;
}

const weights: Partial<Record<number, string>> = {
  100: 'Thin',
  200: 'Extra light',
  300: 'Light',
  400: 'Regular',
  500: 'Medium',
  600: 'Semibold',
  700: 'Bold',
  800: 'Extra bold',
  900: 'Black',
};

/** Contrast as in WCAG 2.2, level AA. Large text may have less. */
export function gradeOf({ size, weight, color, ground }: Reading) {
  if (!ground) return null;
  const ratio = contrastOf(color, ground);
  const isLarge = size >= 24 || (size >= 18.66 && weight >= 700);
  // Cut, not rounded: 4.49 must never look like 4.5.
  const shown = tidy(Math.floor(ratio * 10) / 10, 1);
  if (ratio < (isLarge ? 3 : 4.5)) return { ratio: shown, word: 'Too low', passes: false };
  return { ratio: shown, word: ratio >= 7 ? 'Great' : 'Good', passes: true };
}

/** The numbers, in the order people read them. */
export const factsOf = ({ size, line, weight, spacing }: Reading) => [
  { label: 'Size', value: `${tidy(size)} px` },
  { label: 'Line', value: line === null ? 'Auto' : tidy(line / size) },
  { label: 'Weight', value: `${weight}`, note: weights[weight] },
  { label: 'Spacing', value: spacing === 0 ? '0' : `${tidy(spacing / size, 3)} em` },
];

export function cssOf(reading: Reading): string {
  const { family, size, line, weight, spacing, color } = reading;
  return [
    `font: ${weight} ${tidy(size)}px${line === null ? '' : `/${tidy(line / size)}`} ${family};`,
    ...(spacing === 0 ? [] : [`letter-spacing: ${tidy(spacing / size, 3)}em;`]),
    `color: ${hexOf(color)};`,
  ].join('\n');
}
