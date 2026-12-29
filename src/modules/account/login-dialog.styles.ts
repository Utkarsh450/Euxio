export const loginDialogStyles = {
  /* In the middle of the screen. On a low one it scrolls. */
  dialog:
    'm-auto max-h-dvh w-[min(100%,27rem)] max-w-none overflow-y-auto bg-transparent p-4 backdrop:bg-black/40 backdrop:transition-opacity backdrop:duration-200 motion-reduce:backdrop:transition-none starting:open:backdrop:opacity-0 dark:backdrop:bg-black/65',
  card: 'relative overflow-clip rounded-[20px] bg-white text-[#18181b] shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_8px_24px_rgb(0_0_0/0.1),0_24px_48px_-12px_rgb(0_0_0/0.18)] transition-[opacity,translate] duration-200 ease-out-soft motion-reduce:transition-none starting:translate-y-2 starting:opacity-0 dark:bg-[#1f1f1f] dark:text-[#ededed] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_24px_48px_-12px_rgb(0_0_0/0.6)]',
  close:
    'absolute top-3 right-3 z-1 inline-flex size-9 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#18181b] shadow-[0_1px_3px_rgb(0_0_0/0.18)] transition-colors duration-150 before:absolute before:-inset-1 hover:bg-white dark:bg-[#1f1f1f]/90 dark:text-white dark:hover:bg-[#1f1f1f]',
  /* Three pictures in a row. The outer ones run out of the card, as if there were more. */
  shelf: 'flex h-[clamp(9rem,34dvh,16rem)] justify-center gap-2 overflow-hidden pt-2',
  picture: 'h-full w-72 shrink-0 overflow-hidden rounded-xl object-cover',
  words: 'px-8 pt-8 pb-8',
  title: 'text-[1.5rem] leading-9 font-semibold tracking-[-0.015em]',
  text: 'mt-1.5 text-[0.9375rem] leading-6 text-pretty text-[#56565c] dark:text-[#aeaeb3]',
  /* The look that Google asks for: its mark in color, on white or on near black. */
  google:
    'mt-8 inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#747775] bg-white px-5 text-[0.9375rem] font-medium text-[#1f1f1f] transition-colors duration-150 hover:bg-[#f4f4f5] disabled:cursor-default disabled:opacity-60 dark:border-[#8e918f] dark:bg-[#131314] dark:text-[#e3e3e3] dark:hover:bg-[#28292a]',
  problem: 'text-small text-pretty not-empty:mt-3',
  note: 'mt-5 text-[0.8125rem] leading-5 text-pretty text-[#56565c] dark:text-[#aeaeb3]',
  link: 'text-inherit underline underline-offset-3 hover:text-[#18181b] dark:hover:text-white',
} as const;
