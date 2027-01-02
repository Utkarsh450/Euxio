export const livingNavStyles = {
  root: 'relative w-88 max-w-full',
  bar: 'relative flex h-19 items-stretch justify-around rounded-full bg-white/70 px-3 shadow-[inset_0_1px_1px_rgb(255_255_255/0.9),0_0_0_1px_rgb(0_0_0/0.06),0_18px_34px_-16px_rgb(0_0_0/0.32)] backdrop-blur-xl will-change-transform dark:bg-white/7 dark:shadow-[inset_0_1px_0.5px_rgb(255_255_255/0.24),inset_0_0_0_1px_rgb(255_255_255/0.07),0_22px_38px_-18px_rgb(0_0_0/0.9)]',
  place:
    'relative flex min-w-0 flex-1 cursor-pointer flex-col items-center rounded-full pt-2.5 outline-none focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring',
  icon: 'block size-9',
  glow: 'absolute top-1 left-1/2 -z-1 h-12 w-16 -translate-x-1/2 rounded-full bg-(--ink) opacity-0 blur-xl transition-opacity duration-500',
  glows: 'opacity-28',
  name: 'mt-0.5 text-xs font-medium text-muted-foreground transition-colors duration-300',
  nameOn: 'text-foreground',
  /* Above the bar there is room for the leap. */
  sky: 'pointer-events-none absolute -top-24 right-0 -bottom-6 left-0',
} as const;
