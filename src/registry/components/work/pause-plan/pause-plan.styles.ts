import { agentCard } from '@/registry/core/agent-status';

export const pausePlanStyles = {
  root: `${agentCard} w-full max-w-md overflow-clip text-sm leading-5.5`,
  inside: 'p-5',
  head: 'flex items-start justify-between gap-3',
  plan: 'text-[0.9375rem] font-medium',
  note: 'text-[0.8125rem] leading-5 text-muted-foreground',
  badge:
    'flex h-7 items-center gap-1.5 rounded-full px-2.5 text-[0.8125rem] font-medium whitespace-nowrap',
  dot: 'size-1.5 rounded-full bg-current',
  label: 'mt-5 text-muted-foreground',
  next: 'mt-0.5 flex items-baseline justify-between gap-3',
  date: 'text-[1.75rem] leading-8 font-medium tracking-[-0.02em] tabular-nums',
  year: 'text-muted-foreground',
  price: 'text-muted-foreground tabular-nums',
  choices: 'mt-5 grid auto-cols-fr grid-flow-col rounded-full bg-muted p-1',
  choice:
    'relative flex h-8 cursor-pointer items-center justify-center rounded-full font-medium whitespace-nowrap has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
  chosen:
    'absolute inset-0 rounded-full bg-card shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.1),0_3px_6px_-2px_rgb(0_0_0/0.08)] dark:bg-foreground/12 dark:shadow-none',
  months: 'mt-3 grid auto-cols-fr grid-flow-col gap-1 rounded-2xl bg-muted p-1.5',
  month:
    'flex flex-col items-center gap-0.5 rounded-xl py-2 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums transition-[background-color,box-shadow,color] duration-250 data-[state=next]:bg-[#4873cd] data-[state=next]:shadow-[0_0_18px_-1px_rgb(77_124_220/0.7)] data-[state=next]:text-white data-[state=skipped]:line-through data-[state=skipped]:decoration-foreground/30',
  monthName: 'font-medium',
  saving: 'mt-3 text-muted-foreground',
  actions: 'mt-5 flex justify-end gap-2',
  error: 'mt-3 text-[0.8125rem] leading-5 text-destructive',
} as const;
