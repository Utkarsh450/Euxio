import type { WidgetAccent, WidgetTone } from './widget.types';

/** Each tone brings its own accents, so colored text stays readable on it. */
const darkAccents =
  '[--widget-blue:#4aa3ff] [--widget-cyan:#5ac8fa] [--widget-green:#30d158] [--widget-lime:#d4e718] [--widget-orange:#ff8a3d] [--widget-purple:#c58bff] [--widget-red:#ff6a60] [--widget-yellow:#ffd60a]';

export const toneClass: Readonly<Record<WidgetTone, string>> = {
  ink: `bg-black text-white shadow-[0_18px_30px_-18px_rgb(0_0_0/0.6),0_2px_6px_-2px_rgb(0_0_0/0.3)] ring-white/10 ${darkAccents}`,
  graphite: `bg-[#222223] text-white shadow-[0_14px_28px_-20px_rgb(0_0_0/0.5)] ring-white/6 ${darkAccents}`,
  paper:
    'bg-white text-neutral-950 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_12px_28px_-18px_rgb(0_0_0/0.22)] ring-black/6 [--widget-blue:#0066d6] [--widget-cyan:#0b7285] [--widget-green:#15803d] [--widget-lime:#567200] [--widget-orange:#d1450b] [--widget-purple:#7c3aed] [--widget-red:#d92d20] [--widget-yellow:#8a5a00]',
};

export const shapeClass = {
  card: 'rounded-(--widget-radius,30px) p-4',
  pill: 'flex h-18 items-center gap-3 rounded-full px-2.5',
  circle: 'mx-auto aspect-square rounded-full',
} as const;

/** The same bright shades on every tone. Only for shapes: as small text they are too pale on white. */
const fills =
  '[--fill-blue:#0a84ff] [--fill-cyan:#45bdf5] [--fill-green:#2fc65b] [--fill-lime:#d2ea1e] [--fill-orange:#ff6b1f] [--fill-purple:#b36bff] [--fill-red:#ff4b55] [--fill-yellow:#ffae0a]';

export const widgetClass = `relative isolate w-full overflow-hidden text-sm leading-tight antialiased ring-1 ring-inset ${fills}`;

/** For text and thin lines. */
export const accentOf = (accent: WidgetAccent) => `var(--widget-tint, var(--widget-${accent}))`;

/** For filled shapes, for example a bar. */
export const fillOf = (accent: WidgetAccent) => `var(--widget-tint-fill, var(--fill-${accent}))`;
