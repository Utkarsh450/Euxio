export const musicCardStyles = {
  root: 'relative isolate w-76 max-w-full overflow-hidden rounded-3xl border border-border bg-card p-5 text-card-foreground',
  /* The cover again, as soft light behind everything. */
  light:
    'absolute -inset-8 -z-1 opacity-30 blur-3xl saturate-150 *:size-full *:object-cover dark:opacity-40',
  stage: 'relative flex h-40 items-center justify-center',
  disc: 'absolute size-38 touch-none rounded-full',
  out: 'cursor-grab active:cursor-grabbing',
  record:
    'relative size-full overflow-hidden rounded-full shadow-[0_6px_20px_rgb(0_0_0/0.35)] *:size-full *:object-cover',
  grooves:
    'absolute inset-0 rounded-full bg-[repeating-radial-gradient(circle,transparent_0_3px,rgb(0_0_0/0.16)_3px_4px)]',
  /* Light stays where it is while the record turns under it. */
  shine:
    'pointer-events-none absolute inset-0 rounded-full bg-[conic-gradient(from_20deg,transparent,rgb(255_255_255/0.38)_8%,transparent_18%,transparent_50%,rgb(255_255_255/0.38)_58%,transparent_68%)]',
  hub: 'pointer-events-none absolute inset-0 m-auto size-11 rounded-full border-10 border-white/85 bg-card shadow-[0_0_0_5px_rgb(255_255_255/0.3)]',
  sleeve:
    'pointer-events-none absolute size-40 overflow-hidden rounded-2xl shadow-[0_8px_24px_rgb(0_0_0/0.3)] *:size-full *:object-cover',
  row: 'mt-5 flex items-center justify-between gap-4',
  title: 'truncate text-base font-semibold',
  artist: 'truncate text-sm text-card-foreground/75',
  play: 'flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background transition-transform duration-200 outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring active:scale-92',
  icon: 'size-5 fill-current',
  bar: 'group/bar relative mt-3 h-6 rounded-full has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-ring',
  track:
    'absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-foreground/20 transition-[height] duration-200 group-hover/bar:h-2.5',
  filled: 'h-full origin-left bg-foreground',
  range: 'absolute inset-0 m-0 size-full cursor-pointer appearance-none opacity-0',
  times: 'flex justify-between text-xs text-card-foreground/75 tabular-nums',
} as const;
