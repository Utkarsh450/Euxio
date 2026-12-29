export const liquidTabsStyles = {
  /* Room above for the bead. */
  root: 'relative w-fit pt-6',
  body: 'relative h-16',
  bar: 'absolute inset-0 overflow-visible fill-card drop-shadow-[0_6px_16px_rgb(0_0_0/0.14)] dark:drop-shadow-[0_6px_16px_rgb(0_0_0/0.5)]',
  outline: 'stroke-border',
  /* Its middle is on the top edge of the bar. */
  bead: 'absolute -top-6 left-0 z-1 -ml-5.5 size-11 cursor-grab touch-none rounded-full transition-colors duration-300 active:cursor-grabbing',
  shine:
    'block size-full rounded-full bg-linear-to-b from-white/30 to-transparent shadow-[inset_0_1px_1px_rgb(255_255_255/0.45)]',
  tabs: 'absolute inset-0 flex px-7',
  tab: 'group/tab relative flex h-full w-15 cursor-pointer justify-center select-none',
  icon: 'absolute top-5.5 size-5 *:size-full',
  resting: 'text-muted-foreground transition-colors group-hover/tab:text-foreground',
  /* Above the bead, and not in the way of a drag. */
  raised: 'pointer-events-none z-2',
  onColor: 'text-white',
  onPrimary: 'text-primary-foreground',
  name: 'pointer-events-none absolute bottom-2.5 text-xs font-medium',
  focus:
    'absolute inset-x-0.5 top-8 bottom-1 rounded-xl group-has-focus-visible/tab:outline-3 group-has-focus-visible/tab:outline-ring',
} as const;
