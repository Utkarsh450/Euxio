export const loginDialogStyles = {
  /* In the middle of the screen. On a low one it scrolls. */
  dialog:
    'm-auto max-h-dvh w-[min(100%,27.5rem)] max-w-none overflow-y-auto bg-transparent p-4 backdrop:bg-black/35 backdrop:backdrop-blur-md backdrop:transition-opacity backdrop:duration-200 motion-reduce:backdrop:transition-none starting:open:backdrop:opacity-0 dark:backdrop:bg-black/60',
  /* A rim of glass around the card. */
  frame:
    'rounded-[34px] bg-white/35 p-2 transition-[opacity,scale,translate] duration-300 ease-out-soft motion-reduce:transition-none starting:translate-y-3 starting:scale-96 starting:opacity-0 dark:bg-white/10',
  card: 'relative overflow-hidden rounded-[26px] bg-white text-center text-[#1d1d1f] dark:bg-[#0d0d0f] dark:text-[#f5f5f7]',
  close:
    'absolute top-3 right-3 z-1 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/75 text-[#4a3a26] transition-colors duration-150 before:absolute before:-inset-1 hover:bg-white dark:bg-black/35 dark:text-white dark:hover:bg-black/55',
  content: 'px-6 pt-6 pb-6',
  title: 'text-[1.375rem] leading-tight font-semibold tracking-tight',
  text: 'mt-1.5 text-[0.9375rem] text-pretty text-muted-foreground',
  note: 'mt-5 flex items-center gap-3 rounded-[22px] border border-border px-4 py-3 text-left text-caption text-balance text-muted-foreground',
  noteIcon: 'size-4.5 shrink-0',
  link: 'text-link underline underline-offset-3',
  problem: 'text-small text-pretty not-empty:mt-4',
  actions: 'flex flex-col-reverse gap-2.5 border-t border-border p-5 min-[420px]:flex-row',
  later:
    'inline-flex min-h-12 grow cursor-pointer items-center justify-center rounded-full border border-border px-5 text-small font-medium transition-colors duration-150 hover:bg-secondary',
  /* The two looks that Google allows: dark on a light card, and light on a dark one. */
  google:
    'inline-flex min-h-12 grow-2 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#131314] px-5 text-small font-medium whitespace-nowrap text-[#e3e3e3] transition-colors duration-150 hover:bg-[#28292a] disabled:cursor-default disabled:opacity-60 dark:bg-white dark:text-[#1f1f1f] dark:hover:bg-[#e8e8e8]',
} as const;
