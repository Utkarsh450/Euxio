export const emojiReactionsStyles = {
  root: 'relative w-fit max-w-full',
  row: 'flex flex-wrap items-center gap-2',
  chip: 'inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-secondary px-3.5 text-sm font-medium text-secondary-foreground ring-1 ring-transparent outline-none transition-[box-shadow,background-color] ring-inset focus-visible:ring-3 focus-visible:ring-ring',
  mine: 'bg-foreground/15 ring-2 ring-foreground/60',
  emoji: 'inline-block text-base leading-none',
  add: 'inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-secondary text-secondary-foreground outline-none transition active:scale-95 focus-visible:ring-3 focus-visible:ring-ring',
  icon: 'size-5',
  picker:
    'absolute bottom-full left-0 z-10 mb-2 flex w-max origin-bottom-left rounded-full border border-border bg-card p-1 shadow-lg',
  choice:
    'inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-xl leading-none outline-none transition duration-150 focus-visible:ring-3 focus-visible:ring-ring motion-safe:hover:-translate-y-1 motion-safe:hover:scale-130',
} as const;
