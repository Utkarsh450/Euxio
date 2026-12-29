export const shareDropsStyles = {
  root: 'relative h-72 w-72 max-w-full',
  picture:
    'absolute top-0 left-1/2 z-1 -ml-19 h-47 w-38 cursor-pointer overflow-hidden rounded-3xl outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring *:size-full *:object-cover',
  /* Everything below is placed from the middle of the bottom edge of the picture. */
  /* The filter only works inside this box, so it stays cheap. */
  melt: 'pointer-events-none absolute top-35 left-1/2 -ml-40 h-36 w-80',
  edge: 'absolute top-12 left-1/2',
  pool: 'absolute -top-10 -left-18.5 h-9.5 w-37 rounded-b-3xl',
  drop: 'absolute -top-5.5 -left-5.5 size-11 rounded-full',
  buttons: 'absolute top-47 left-1/2',
  button:
    'flex size-full cursor-pointer items-center justify-center rounded-full text-white transition-[filter] duration-150 outline-none hover:brightness-125 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring *:size-5',
  hint: 'pointer-events-none absolute inset-x-0 top-50 text-center text-sm text-muted-foreground',
  status: 'absolute block inset-x-0 bottom-0 text-center text-sm text-muted-foreground',
  error: 'text-destructive',
} as const;
