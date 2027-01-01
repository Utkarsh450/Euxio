/** In pixels. The line needs to know them. */
export const row = { height: 56, gap: 8 } as const;

export const agendaWidgetStyles = {
  root: 'flex h-40 gap-3 py-4 pr-4 pl-5',
  date: 'flex w-16 shrink-0 flex-col',
  quiet: 'text-[15px] opacity-60',
  day: 'mt-0.5 text-[28px] leading-none font-medium tracking-[-0.022em]',
  count: 'mt-auto text-xs',
  list: 'relative m-0 flex min-w-0 flex-1 list-none flex-col gap-2 self-center p-0',
  event: 'flex h-14 flex-col justify-center rounded-[14px] px-3.5 transition-colors duration-300',
  on: 'bg-(--widget-tint-fill,var(--fill-orange)) text-black',
  title: 'truncate text-sm font-medium tracking-[-0.01em]',
  time: 'mt-0.5 text-xs tabular-nums opacity-75',
  line: 'pointer-events-none absolute top-0 -left-2 h-0.5 w-5 rounded-full bg-(--widget-tint,var(--widget-orange))',
  dot: 'absolute -top-[3.5px] -left-1 size-2.25 rounded-full bg-(--widget-tint,var(--widget-orange))',
} as const;
