export const worldTimeStyles = {
  root: 'flex h-40 flex-col',
  city: 'text-[17px] font-medium tracking-[-0.01em]',
  quiet: 'mt-0.5 text-[13px] opacity-60',
  day: 'relative mt-5 h-0.5 rounded-full bg-current/15',
  over: 'absolute inset-0 origin-left rounded-full bg-(--widget-tint-fill,var(--fill-orange))',
  sun: 'absolute top-1/2 -ml-1.25 size-2.5 -translate-y-1/2 rounded-full bg-(--widget-tint-fill,var(--fill-orange))',
  foot: 'mt-auto flex items-end justify-between',
  time: 'text-[27px] leading-none font-medium tracking-[-0.022em] tabular-nums',
  colon: 'motion-safe:animate-pulse',
  badge:
    'rounded-full bg-current/12 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap tabular-nums',
  glow: 'pointer-events-none absolute -right-14 -bottom-14 -z-1 size-44 bg-[radial-gradient(closest-side,currentColor,color-mix(in_srgb,currentColor_38%,transparent)_42%,color-mix(in_srgb,currentColor_8%,transparent)_78%,transparent)] text-(--widget-tint-fill,var(--fill-orange)) opacity-30',
} as const;
