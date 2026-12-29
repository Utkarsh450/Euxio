export const workoutCalendarStyles = {
  root: 'p-5',
  head: 'flex items-end justify-between px-1',
  title: 'mt-0.5 text-xl font-medium tracking-[-0.02em]',
  month: 'text-[13px] opacity-60',
  count: 'text-right text-xs',
  number:
    'block text-[26px] leading-none font-medium tracking-[-0.022em] text-(--widget-tint,var(--widget-lime))',
  grid: 'mt-3 grid grid-cols-7 place-items-center gap-1',
  week: 'pb-1 text-[11px] opacity-60',
  day: 'relative isolate flex aspect-square w-full max-w-9 cursor-pointer items-center justify-center rounded-full bg-current/7 text-[13px] tabular-nums outline-none transition-colors hover:bg-current/18 focus-visible:ring-2 focus-visible:ring-current',
  fill: 'absolute inset-0 -z-1 rounded-full bg-(--widget-tint-fill,var(--fill-lime))',
  today: 'font-semibold ring-2 ring-(--fill-orange)',
} as const;
