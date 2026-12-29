export const saleStyles = {
  /* A calm light from below, in the color of the season. */
  root: 'relative isolate flex min-h-11 items-center justify-center overflow-hidden bg-(--season-deep-1) bg-[radial-gradient(60%_160%_at_50%_130%,var(--season-deep-2),transparent)] pr-12 pl-4 text-white in-data-sale-closed:hidden sm:px-12',
  /* Thins out towards the words. A phone has no room beside them. */
  scene:
    'absolute inset-y-0 -z-10 w-[30%] opacity-100 transition-opacity duration-500 data-[side=left]:left-0 data-[side=right]:right-12 max-md:hidden starting:opacity-0',
  motif: 'absolute -translate-y-1/2',
  season: {
    winter: 'hidden in-data-[season=winter]:inline',
    spring: 'hidden in-data-[season=spring]:inline',
    summer: 'hidden in-data-[season=summer]:inline',
    autumn: 'hidden in-data-[season=autumn]:inline',
  },
  text: 'flex min-w-0 items-center gap-x-3 text-small font-medium',
  badge:
    'shrink-0 rounded-full border border-white/35 bg-white/15 px-2.5 py-0.5 text-xs font-semibold',
  message: 'min-w-0 py-1 leading-snug text-balance',
  note: 'shrink-0 text-white/85 max-md:hidden',
  action:
    'group inline-flex min-h-11 shrink-0 items-center gap-1.5 underline decoration-white/40 underline-offset-4 transition-colors duration-150 hover:decoration-white focus-visible:outline-white',
  arrow:
    'size-3.5 transition-transform duration-200 ease-out-soft max-sm:hidden motion-safe:group-hover:translate-x-0.5',
  close:
    'absolute top-0 right-0 flex size-11 cursor-pointer items-center justify-center text-white/85 transition-colors duration-150 hover:text-white focus-visible:-outline-offset-4 focus-visible:outline-white',
} as const;
