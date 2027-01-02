export const guardButtonStyles = {
  root: 'relative inline-flex max-w-full flex-col items-center',
  button:
    'relative flex h-16 min-w-62 max-w-full cursor-pointer touch-manipulation items-center justify-center rounded-full bg-[#e6e5e2] pr-8 pl-16 text-lg font-semibold text-[#1b1b1d] shadow-[inset_0_2px_5px_rgb(0_0_0/0.13),inset_0_0_0_1px_rgb(0_0_0/0.03)] outline-none select-none [-webkit-touch-callout:none] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#29292c] dark:text-[#f4f4f2] dark:shadow-[inset_0_2px_6px_rgb(0_0_0/0.5),inset_0_0_0_1px_rgb(255_255_255/0.05)]',
  busy: 'cursor-default',
  track: 'pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]',
  red: 'absolute inset-y-0 left-0 w-full origin-left bg-[linear-gradient(180deg,#ef5154,#dc2c33_55%,#c7222a)] shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.4)] [clip-path:inset(0_calc(100%-var(--edge,0px))_0_0_round_0_12px_12px_0)]',
  figure: 'pointer-events-none absolute inset-0 size-full overflow-visible',
  letter: 'inline-block whitespace-pre transition-colors duration-100 data-[over=true]:text-white',
  word: 'relative z-1 flex items-center gap-2 whitespace-nowrap',
  result: 'absolute inset-0 z-1 flex items-center justify-center gap-2 text-white *:[svg]:size-5',
  error: 'absolute inset-x-0 top-full mt-4 text-center text-sm text-balance text-destructive',
} as const;
