export const liveStreamStyles = {
  head: 'flex items-center gap-3',
  icon: 'flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-(--widget-tint-fill,var(--fill-red)) text-white',
  words: 'min-w-0 flex-1',
  live: 'text-[11px] tracking-[0.06em] uppercase opacity-60',
  title: 'mt-0.5 truncate text-[17px] font-medium tracking-[-0.01em]',
  peak: 'text-right text-[13px]',
  peakValue: 'mt-0.5 block text-[17px] font-medium tracking-[-0.01em]',
  quiet: 'opacity-60',
  watching: 'min-w-0 truncate text-[15px] opacity-60',
  numbers: 'mt-3.5 flex items-baseline gap-1.5',
  now: 'text-[34px] leading-none font-medium tracking-[-0.022em]',
  change:
    'ml-auto shrink-0 self-center text-right text-[11px] leading-[1.35] font-medium whitespace-nowrap text-(--widget-tint,var(--widget-red)) tabular-nums',
  chart: 'relative mt-3 mr-2 h-13 text-(--widget-tint-fill,var(--fill-red))',
  svg: 'absolute inset-0 size-full overflow-visible',
  line: 'fill-none stroke-current stroke-2',
  area: 'stroke-none',
  point:
    'absolute -right-1.5 size-3 -translate-y-1/2 rounded-full bg-current ring-5 ring-(--widget-tint-fill,var(--fill-red))/30',
  root: 'px-5 pt-5 pb-4',
  middle: 'stroke-current stroke-1 opacity-35 [stroke-dasharray:3_4]',
} as const;
