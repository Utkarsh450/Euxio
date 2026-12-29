export const timeScrubberStyles = {
  root: 'relative w-80 max-w-full overflow-hidden rounded-2xl bg-card pt-5 text-card-foreground ring-1 ring-border has-focus-visible:ring-3 has-focus-visible:ring-ring',
  disabled: 'pointer-events-none opacity-50',
  time: 'flex h-10 items-baseline justify-center gap-2 text-3xl font-semibold',
  /* Room for the widest time, so 9:45 to 10:00 moves nothing sideways. */
  clock: 'min-w-[4.5ch] justify-end',
  period: 'w-7 text-sm font-medium text-muted-foreground',
  ruler:
    'relative mt-2 h-20 cursor-grab touch-pan-y mask-x-from-70% select-none active:cursor-grabbing',
  track: 'absolute top-4 left-1/2 h-14 will-change-transform',
  hour: 'absolute top-0',
  ticks: 'overflow-visible stroke-foreground/70 stroke-[1.5]',
  label:
    'absolute top-8 left-0 -translate-x-1/2 text-xs whitespace-nowrap text-muted-foreground tabular-nums',
  needle:
    'pointer-events-none absolute top-3 left-1/2 h-8 w-0.75 -translate-x-1/2 rounded-full bg-destructive',
} as const;
