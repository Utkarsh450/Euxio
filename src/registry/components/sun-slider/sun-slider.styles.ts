import { agentCard } from '@/registry/core/agent-status';

export const sunSliderStyles = {
  root: `${agentCard} w-full max-w-md p-5 text-sm leading-5.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring`,
  head: 'flex items-end justify-between gap-4',
  label: 'text-[0.9375rem] font-medium',
  time: 'mt-2 text-[1.75rem] leading-8 font-medium tracking-[-0.02em] tabular-nums',
  left: 'text-muted-foreground tabular-nums',
  plot: 'relative mt-4',
  curve: 'block w-full overflow-visible',
  /* The whole curve is the slider. */
  input: 'absolute inset-0 m-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing',
  horizon: 'stroke-border',
  day: 'fill-none stroke-[#1f6bff] stroke-[2.5]',
  /* The part of the day that is over. */
  light: 'fill-[#1f6bff]/14 stroke-none',
  night: 'fill-none stroke-foreground/22 stroke-2',
  tick: 'stroke-foreground/25',
  plumb: 'stroke-foreground/25',
  gap: 'fill-card',
  sun: 'fill-card stroke-foreground/60 stroke-[1.75] data-day:fill-[#ffab00] data-day:stroke-[#ffab00]',
  foot: 'mt-3 flex justify-between text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
} as const;
