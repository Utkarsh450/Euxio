export const streakGridStyles = {
  head: 'flex items-center gap-3',
  icon: 'flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-(--widget-tint-fill,#1f8a47) text-white',
  words: 'min-w-0 flex-1',
  quiet: 'text-[11px] tracking-[0.06em] uppercase opacity-60',
  strong: 'mt-0.5 text-[17px] font-medium tracking-[-0.01em]',
  right: 'text-right',
  grid: 'mt-4 grid grid-flow-col grid-rows-7 justify-between gap-y-1',
  cell: 'size-3 rounded-[4px] bg-(--widget-tint-fill,var(--fill-green))',
  empty: 'bg-current',
  today: 'shadow-[0_0_12px_2px_var(--widget-tint-fill,var(--fill-green))]',
  root: 'p-5',
} as const;

/** By level. The first is an empty day. */
export const strengths = [0.12, 0.3, 0.5, 0.75, 1] as const;
