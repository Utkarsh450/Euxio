export const areaChartStyles = {
  root: 'w-full rounded-3xl bg-card p-5 text-card-foreground ring-1 ring-border',
  header: 'flex min-h-9 items-start justify-between gap-4',
  title: 'text-sm text-muted-foreground',
  number: 'mt-0.5 block text-3xl font-semibold tracking-tight',
  legend: 'mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground',
  key: 'flex items-center gap-2',
  swatch: 'size-2 rounded-full',
  amount: 'font-medium text-card-foreground tabular-nums',
  /* The plot goes to both edges of the card. */
  plot: 'relative -mx-5 mt-4 h-36 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring',
  svg: 'absolute inset-0 size-full overflow-visible',
  grid: 'stroke-border',
  line: 'fill-none stroke-[2.5px] [stroke-linecap:round] [stroke-linejoin:round]',
  dot: 'pointer-events-none absolute -mt-1.5 -ml-1.5 size-3 scale-0 rounded-full opacity-0 shadow-[0_0_0_3px_var(--card),0_0_18px_4px_currentColor] transition-[scale,opacity] duration-200 data-shown:scale-100 data-shown:opacity-100',
  guide:
    'pointer-events-none absolute inset-y-0 w-px bg-linear-to-b from-transparent via-foreground/35 to-transparent opacity-0 transition-opacity duration-200 data-shown:opacity-100',
  /* Invisible, but it gives the chart a keyboard and a touch handle. */
  slider:
    'absolute inset-0 size-full cursor-crosshair touch-pan-y appearance-none opacity-0 outline-none!',
  axis: 'mt-2 flex justify-between text-xs text-muted-foreground tabular-nums',
} as const;
