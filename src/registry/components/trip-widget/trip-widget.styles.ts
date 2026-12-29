export const tripWidgetStyles = {
  root: 'flex h-40 flex-col p-5',
  head: 'flex items-center gap-2',
  icon: '*:size-7',
  distance: 'flex items-baseline text-[42px] leading-none font-medium tracking-[-0.022em]',
  unit: 'ml-1 text-lg font-normal tracking-[-0.01em]',
  ring: 'ml-auto',
  percent: 'text-xs font-medium tabular-nums',
  facts: 'm-0 mt-auto flex justify-between border-t border-current/12 pt-3.5',
  name: 'text-[13px] opacity-60',
  value: 'm-0 mt-0.5 text-[15px] font-medium tracking-[-0.01em] tabular-nums',
} as const;
