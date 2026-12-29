import type { Sky } from './weather-card.types';

/** Dark enough for white text, in light and in dark mode. */
export const skies: Readonly<Record<Sky, string>> = {
  sun: 'bg-linear-to-b from-[#1257ad] via-[#1f69bd] to-[#2a6fb4]',
  cloud: 'bg-linear-to-b from-[#40546c] via-[#4f6379] to-[#5a6b7d]',
  rain: 'bg-linear-to-b from-[#1f3550] via-[#2f4964] to-[#3f5a73]',
  snow: 'bg-linear-to-b from-[#3d5a85] via-[#4a6a94] to-[#566f92]',
  storm: 'bg-linear-to-b from-[#1a1a35] via-[#2a2a4c] to-[#3d3a5e]',
};

export const weatherCardStyles = {
  root: 'relative isolate w-full max-w-88 overflow-hidden rounded-3xl text-white shadow-[0_18px_40px_-18px_rgb(0_0_0/0.5)]',
  sky: 'absolute inset-0 -z-1 overflow-hidden',
  layer: 'absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none',
  sun: 'absolute top-4 right-8 size-20 transition-[translate,opacity] duration-900 ease-out motion-reduce:transition-none',
  sunDown: 'translate-x-10 -translate-y-24 opacity-0',
  glow: 'absolute -inset-24 rounded-full bg-[radial-gradient(closest-side,rgb(255_244_200/0.6),rgb(255_226_150/0.18)_45%,transparent)]',
  disc: 'absolute inset-2 rounded-full bg-[#fff6da] shadow-[0_0_34px_10px_rgb(255_240_190/0.75)]',
  clouds:
    'absolute inset-0 opacity-100 transition-[translate,opacity] duration-900 ease-out motion-reduce:transition-none',
  cloudsAway: 'translate-x-24 opacity-0',
  cloudOne: 'absolute -top-10 right-2 h-24 w-56 rounded-full bg-white/22 blur-2xl',
  cloudTwo: 'absolute top-10 -right-14 h-20 w-48 rounded-full bg-white/16 blur-2xl',
  canvas: 'absolute inset-0 size-full',
  /* Soft and rare. Nothing here flashes more than once in six seconds. */
  flash:
    'absolute inset-0 bg-[radial-gradient(circle_at_70%_0%,rgb(224_224_255/0.75),transparent_65%)] opacity-0',
  content: 'relative p-5 text-shadow-[0_1px_6px_rgb(0_0_0/0.25)]',
  place: 'text-base font-semibold',
  when: 'text-sm tabular-nums',
  now: 'mt-3 flex text-6xl font-light tracking-tighter',
  words: 'mt-1 flex justify-between text-sm font-medium',
  range: 'tabular-nums',
  chart:
    'relative mt-3 h-20 rounded-lg has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-white',
  svg: 'absolute inset-0 size-full overflow-visible',
  area: 'fill-white/15',
  line: 'fill-none stroke-white stroke-2',
  guide: 'absolute inset-y-0 w-px bg-white/50',
  point:
    'absolute size-3 -translate-1/2 rounded-full bg-white shadow-[0_0_0_4px_rgb(255_255_255/0.3)]',
  /* The thumb is one pixel wide, so the pointer and the line agree. */
  scrub:
    'absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:h-20 [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-20 [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none',
  days: 'm-0 mt-4 flex min-w-0 border-0 p-0 gap-1',
  day: 'flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 rounded-2xl py-2.5 text-xs font-medium outline-none transition-colors duration-200 hover:bg-white/12 focus-visible:ring-3 focus-visible:ring-white aria-pressed:bg-black/25',
  icon: 'size-5',
} as const;
