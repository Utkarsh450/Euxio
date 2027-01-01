export const trendWidgetStyles = {
  root: 'flex h-40 flex-col',
  head: 'flex items-start justify-between',
  label: 'text-[11px] font-semibold tracking-[0.05em] uppercase',
  quiet: 'mt-0.5 text-[11px] opacity-60',
  arrow: 'size-5',
  chart: '-mx-4 mt-1.5 h-9 w-[calc(100%+2rem)] overflow-visible',
  line: 'fill-none stroke-current stroke-2',
  value: 'mt-auto flex text-[36px] leading-none font-medium tracking-[-0.022em]',
} as const;
