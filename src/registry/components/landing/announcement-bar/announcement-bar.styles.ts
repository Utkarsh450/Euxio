export const announcementBarStyles = {
  /* The colors are on the bar, so they stay while it folds. */
  root: 'overflow-hidden bg-foreground text-sm text-background',
  bar: 'grid min-h-11 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 px-1.5',
  steps: 'flex',
  window: 'relative col-start-2 grid overflow-hidden',
  line: 'col-start-1 row-start-1 flex flex-wrap items-center justify-center gap-x-2 px-1 py-2.5 text-center text-pretty',
  link: 'font-medium underline underline-offset-3 outline-none hover:no-underline focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
  /* Looks 28 pixels small, but takes clicks on 44. */
  button:
    'group/bar relative inline-flex size-8 cursor-pointer items-center justify-center outline-none before:absolute before:-inset-x-0.5 before:-inset-y-1.5',
  face: 'inline-flex size-7 items-center justify-center rounded-full opacity-75 transition duration-150 group-hover/bar:bg-background/15 group-hover/bar:opacity-100 group-focus-visible/bar:opacity-100 group-focus-visible/bar:outline-2 group-focus-visible/bar:outline-current group-active/bar:scale-90',
  icon: 'size-4',
} as const;
