export const cohortChartStyles = {
  root: 'm-0 w-full max-w-110 rounded-3xl border border-border bg-card p-4 sm:p-5 text-card-foreground',
  label: 'text-sm text-muted-foreground',
  headline: 'mt-1 text-2xl font-semibold tracking-tight tabular-nums',
  detail: 'mt-1 min-h-5 text-sm text-muted-foreground tabular-nums',
  table: 'mt-3 w-full table-fixed border-separate border-spacing-0.5 text-xs tabular-nums',
  plot: 'relative h-20 p-0',
  /* Starts where the first column of numbers starts. */
  lines: 'absolute inset-y-0 right-0 left-26',
  svg: 'absolute inset-0 size-full overflow-visible',
  line: 'fill-none stroke-muted-foreground/30 stroke-[1.25px] transition-[stroke] duration-200 [stroke-linejoin:round]',
  average: 'fill-none stroke-muted-foreground stroke-[1.5px] [stroke-dasharray:4_4]',
  chosen:
    'fill-none stroke-[#3a62b8] stroke-[2.5px] [stroke-linecap:round] [stroke-linejoin:round] dark:stroke-[#8fb0f2]',
  guide: 'absolute inset-y-0 w-px bg-foreground/25',
  corner: 'p-0 text-left font-normal text-muted-foreground',
  people: 'p-0 pr-1.5 text-right font-normal text-muted-foreground',
  column: 'h-6 p-0 text-center font-normal text-muted-foreground',
  rowName: 'p-0 text-left font-normal',
  strong: 'font-semibold text-card-foreground',
  cell: 'relative h-8 p-0',
  button:
    'relative flex size-full cursor-pointer items-center justify-center rounded-md outline-none',
  ring: 'pointer-events-none absolute -inset-0.5 z-1 border-2 border-foreground',
  legend: 'mt-3 flex items-center justify-end gap-2 text-xs text-muted-foreground tabular-nums',
  scale: 'flex gap-0.5',
  step: 'h-2 w-4 rounded-sm',
} as const;

/** From few to many. Every pair of colors is readable, in light and in dark mode. */
export const heat = [
  'bg-[#f0f4fe] text-[#152648] dark:bg-[#152648]/60 dark:text-[#e2eafc]',
  'bg-[#e2eafc] text-[#152648] dark:bg-[#152648] dark:text-[#e2eafc]',
  'bg-[#d0defa] text-[#152648] dark:bg-[#1d3463] dark:text-[#f0f4fe]',
  'bg-[#b8ccf8] text-[#152648] dark:bg-[#274580] dark:text-white',
  'bg-[#3a62b8] text-white dark:bg-[#3a62b8] dark:text-white',
  'bg-[#274580] text-white dark:bg-[#b8ccf8] dark:text-[#152648]',
] as const;
