export const sunSliderStyles = {
  root: 'w-100 max-w-full rounded-[20px] bg-card p-4 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05)] ring-1 ring-border has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
  head: 'flex items-end justify-between gap-4',
  label: 'text-[0.8125rem] leading-5 text-muted-foreground',
  time: 'text-[1.625rem] leading-tight font-medium tracking-tight tabular-nums',
  left: 'pb-1 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  plot: 'relative mt-3',
  curve: 'block w-full overflow-visible',
  /* The whole curve is the slider. */
  input: 'absolute inset-0 m-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing',
  horizon: 'stroke-border',
  day: 'fill-none stroke-foreground stroke-[1.75]',
  night: 'fill-none stroke-foreground/25 stroke-[1.75]',
  tick: 'stroke-foreground/25',
  plumb: 'stroke-foreground/25',
  gap: 'fill-card',
  sun: 'fill-card stroke-foreground/60 stroke-[1.75] data-day:fill-[#f5a524] data-day:stroke-[#f5a524]',
  foot: 'mt-2 flex justify-between text-xs text-muted-foreground tabular-nums',
} as const;
