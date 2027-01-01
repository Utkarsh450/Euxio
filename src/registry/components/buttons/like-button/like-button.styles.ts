export const likeButtonStyles = {
  root: 'relative w-fit',
  button:
    'relative flex h-12 min-w-12 cursor-pointer items-center justify-center rounded-full bg-secondary px-3.5 text-base font-medium text-secondary-foreground transition-colors duration-200 outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
  idle: 'hover:bg-rose-100 hover:text-rose-800 dark:hover:bg-rose-950 dark:hover:text-rose-200',
  liked: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200',
  heart: 'relative block size-5.5 shrink-0',
  outline: 'fill-none stroke-current stroke-2',
  fill: 'origin-center fill-rose-500 [transform-box:fill-box]',
  count: 'overflow-hidden',
  number: 'pl-2',
  burst: 'pointer-events-none absolute top-1/2 left-1/2',
  ring: 'absolute -top-6 -left-6 size-12 rounded-full border-2 border-rose-400',
  dot: 'absolute -top-0.75 -left-0.75 size-1.5 rounded-full',
  error: 'absolute top-full left-1/2 mt-2 w-max max-w-60 -translate-x-1/2 text-sm text-destructive',
} as const;
