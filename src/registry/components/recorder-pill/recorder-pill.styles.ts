export const recorderPillStyles = {
  root: 'pr-2 pl-5',
  words: 'min-w-0 flex-1',
  time: 'flex items-center gap-1.5 text-[13px] font-medium text-(--widget-red) tabular-nums',
  dot: 'size-2 rounded-full bg-current',
  live: 'motion-safe:animate-pulse',
  title: 'mt-0.5 truncate text-base font-medium tracking-[-0.01em]',
  meter: 'space-y-1',
  row: 'flex gap-0.5',
  cell: 'h-3 w-1 rounded-[2px] transition-opacity duration-100',
  fine: 'bg-(--widget-green)',
  loud: 'bg-(--widget-yellow)',
  hot: 'bg-(--widget-red)',
  off: 'opacity-20',
  button:
    'relative flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full border-[2.5px] border-(--fill-red) outline-none transition-[scale] focus-visible:ring-3 focus-visible:ring-current focus-visible:ring-inset active:scale-92',
  shape: 'bg-(--fill-red)',
} as const;
