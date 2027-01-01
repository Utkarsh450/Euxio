export const fileTransferStyles = {
  root: 'p-5',
  row: 'flex items-center gap-4',
  icon: 'relative flex size-9 shrink-0 items-center justify-center',
  words: 'min-w-0 flex-1',
  size: 'text-[28px] leading-none font-medium tracking-[-0.022em] tabular-nums',
  unit: 'text-base font-normal tracking-normal opacity-60',
  name: 'mt-1 truncate text-[15px] opacity-60',
  right: 'shrink-0 text-right',
  speed:
    'text-[21px] leading-none font-medium tracking-[-0.022em] text-(--widget-tint,var(--widget-green)) tabular-nums',
  left: 'text-xs tabular-nums opacity-60',
  track: 'mt-4 h-1.25 overflow-hidden rounded-full bg-current/18',
  bar: 'h-full w-full origin-left rounded-full bg-(--widget-tint-fill,var(--fill-green))',
} as const;
