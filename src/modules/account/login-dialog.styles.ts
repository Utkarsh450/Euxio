export const loginDialogStyles = {
  /* At the top and in the middle, just below the header. */
  dialog:
    'mx-auto mt-20 mb-auto w-[min(calc(100%-2rem),25rem)] max-w-none overflow-visible bg-transparent p-0 text-card-foreground backdrop:bg-background/60 backdrop:backdrop-blur-md backdrop:transition-opacity backdrop:duration-200 motion-reduce:backdrop:transition-none starting:open:backdrop:opacity-0',
  card: 'relative origin-top rounded-[32px] border border-border/60 bg-card px-6 pt-9 pb-6 text-center shadow-2xl shadow-black/15 transition-[opacity,scale,translate] duration-300 ease-out-soft motion-reduce:transition-none sm:px-8 starting:-translate-y-3 starting:scale-97 starting:opacity-0',
  close:
    'absolute top-3 right-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground',
  mark: 'mx-auto size-12',
  title: 'mt-5 text-[1.5rem] leading-tight font-semibold tracking-tight',
  text: 'mt-2 text-pretty text-muted-foreground',
  google:
    'mt-7 inline-flex min-h-13 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#747775] bg-white px-5 font-medium text-[#1f1f1f] transition-colors duration-150 hover:bg-[#f2f2f2] disabled:cursor-default disabled:opacity-60 dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#28292a]',
  problem: 'text-small text-pretty not-empty:mt-4',
  note: 'mt-5 text-caption text-pretty text-muted-foreground',
  link: 'text-link underline underline-offset-3',
} as const;
