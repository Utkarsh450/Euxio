export const toggleStyles = {
  root: 'w-80 max-w-full',
  row: 'flex min-h-11 cursor-pointer items-center justify-between gap-4 has-disabled:cursor-not-allowed has-disabled:opacity-50',
  text: 'min-w-0 text-sm',
  label: 'block font-medium',
  description: 'mt-0.5 block text-muted-foreground',
  error: 'mt-1 text-sm text-destructive',
  track:
    'relative h-8 w-13.5 shrink-0 rounded-full bg-muted-foreground/45 p-0.75 transition-colors duration-200 has-checked:bg-success has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring',
  input:
    'absolute -inset-1.5 z-1 m-0 cursor-pointer touch-pan-y opacity-0 disabled:cursor-not-allowed',
  thumb:
    'flex h-6.5 items-center justify-center rounded-full bg-white text-neutral-600 shadow-[0_1px_2px_rgb(0_0_0/0.25),0_3px_8px_rgb(0_0_0/0.15)]',
  mark: 'size-4 transition-opacity duration-150',
  /* Waits a moment, so a quick save never flashes. */
  spinner:
    'absolute size-4 animate-spin opacity-0 transition-opacity duration-150 motion-reduce:animate-none',
  busy: 'opacity-100 delay-150',
  away: 'opacity-0 delay-150',
} as const;
