import type { WidgetAccent, WidgetTone } from '@/registry/core/widget';

export const tones = [
  { value: 'ink', label: 'Black', color: '#000000' },
  { value: 'graphite', label: 'Gray', color: '#3a3a3d' },
  { value: 'paper', label: 'White', color: '#ffffff' },
] as const satisfies readonly { value: WidgetTone; label: string; color: string }[];

export type Tint = WidgetAccent | 'own';

export const tints = [
  {
    value: 'own',
    label: 'Its own',
    color: 'conic-gradient(#ff453a,#ffd60a,#30d158,#4d7cdc,#bf5af2,#ff453a)',
  },
  { value: 'red', label: 'Red', color: '#ff453a' },
  { value: 'orange', label: 'Orange', color: '#ff9f0a' },
  { value: 'green', label: 'Green', color: '#30d158' },
  { value: 'cyan', label: 'Cyan', color: '#64d2ff' },
  { value: 'blue', label: 'Blue', color: '#4d7cdc' },
  { value: 'purple', label: 'Purple', color: '#bf5af2' },
] as const satisfies readonly { value: Tint; label: string; color: string }[];

/** On the widget itself, because every tone brings its own shade of each color. */
export const tintClass: Partial<Record<Tint, string>> = {
  red: '[&_article]:[--widget-tint:var(--widget-red)] [&_article]:[--widget-tint-fill:var(--fill-red)]',
  orange:
    '[&_article]:[--widget-tint:var(--widget-orange)] [&_article]:[--widget-tint-fill:var(--fill-orange)]',
  green:
    '[&_article]:[--widget-tint:var(--widget-green)] [&_article]:[--widget-tint-fill:var(--fill-green)]',
  cyan: '[&_article]:[--widget-tint:var(--widget-cyan)] [&_article]:[--widget-tint-fill:var(--fill-cyan)]',
  blue: '[&_article]:[--widget-tint:var(--widget-blue)] [&_article]:[--widget-tint-fill:var(--fill-blue)]',
  purple:
    '[&_article]:[--widget-tint:var(--widget-purple)] [&_article]:[--widget-tint-fill:var(--fill-purple)]',
};
