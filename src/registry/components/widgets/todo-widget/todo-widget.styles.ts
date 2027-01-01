export const todoWidgetStyles = {
  root: 'flex h-40 flex-col p-3.5',
  head: 'flex justify-between px-1',
  title: 'text-[15px] opacity-60',
  left: 'text-[17px] font-medium',
  list: 'm-0 mt-1 list-none p-0',
  item: 'flex min-h-7.5 cursor-pointer items-center gap-2.5 rounded-lg px-1 text-sm has-focus-visible:ring-2 has-focus-visible:ring-current',
  box: 'flex size-4.5 shrink-0 items-center justify-center rounded-[6px] ring-[1.5px] ring-current/35 ring-inset',
  fill: 'flex size-full items-center justify-center rounded-md text-(--check)',
  label: 'relative truncate',
  strike: 'absolute inset-x-0 top-1/2 h-px origin-left bg-current',
  track: 'mx-1 mt-auto mb-1 h-1 overflow-hidden rounded-full bg-current/15',
  bar: 'size-full origin-left',
} as const;
