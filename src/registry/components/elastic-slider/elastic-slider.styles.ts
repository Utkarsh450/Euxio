export const elasticSliderStyles = {
  root: 'w-80 max-w-full',
  disabled: 'opacity-50',
  head: 'flex items-baseline justify-between gap-4 text-sm font-medium',
  value: 'text-muted-foreground tabular-nums',
  row: 'mt-1 flex items-center gap-3',
  icon: 'flex size-5 shrink-0 text-muted-foreground *:size-full',
  /* 44 pixels to grab, although the bar looks thin. */
  area: 'relative flex h-11 min-w-0 grow cursor-grab touch-pan-y items-center select-none active:cursor-grabbing',
  bar: 'h-2.5 w-full overflow-hidden rounded-full bg-secondary group-has-focus-visible/slider:outline-3 group-has-focus-visible/slider:outline-offset-3 group-has-focus-visible/slider:outline-ring',
  fill: 'h-full bg-foreground',
} as const;
