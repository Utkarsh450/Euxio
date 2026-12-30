import { agentCard } from '@/registry/core/agent-status';

export const agentCheckpointsStyles = {
  root: `${agentCard} w-full max-w-md text-sm leading-5.5`,
  head: 'flex min-h-12 items-center justify-between gap-3 px-4 pt-1',
  title: 'text-[0.9375rem] font-medium',
  count: 'text-[0.8125rem] text-muted-foreground tabular-nums',
  list: 'relative px-2 pb-2',
  row: 'group/point relative grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-start gap-x-2.5 rounded-xl py-2 pr-2 pl-2 transition-colors duration-150 hover:bg-foreground/3',
  /* A line from dot to dot. Beyond the present it is only dashed. */
  line: 'absolute top-7 -bottom-2.5 left-[1.21875rem] border-l-2 border-foreground/70 transition-colors duration-300 group-data-[place=now]/point:border-dashed group-data-[place=now]/point:border-foreground/25 group-data-[place=later]/point:border-dashed group-data-[place=later]/point:border-foreground/25',
  spot: 'relative flex h-5.5 items-center justify-center',
  dot: 'size-3 rounded-full border-2 border-foreground/70 bg-foreground/70 transition-colors duration-300 group-data-[place=later]/point:border-foreground/30 group-data-[place=later]/point:bg-card group-data-[place=now]/point:border-transparent group-data-[place=now]/point:bg-transparent',
  now: 'absolute size-4 rounded-full bg-[#4d7cdc] shadow-[0_0_16px_rgb(77_124_220/0.7)] ring-3 ring-card',
  label:
    'text-pretty wrap-anywhere transition-colors duration-300 group-data-[place=later]/point:text-muted-foreground group-data-[place=now]/point:font-medium',
  facts: 'flex flex-wrap gap-x-2 text-[0.8125rem] leading-5 text-muted-foreground tabular-nums',
  added: 'text-emerald-800 dark:text-emerald-300',
  removed: 'text-red-700 dark:text-red-300',
  /* Always there for the keyboard and for fingers. A mouse brings it up. */
  go: 'relative h-8 cursor-pointer rounded-full px-3 text-[0.8125rem] font-medium text-muted-foreground opacity-0 outline-none transition duration-150 before:absolute before:-inset-1.5 group-hover/point:opacity-100 hover:bg-foreground/6 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:opacity-100',
  here: 'pt-0.5 text-[0.8125rem] font-medium text-[#33579f] dark:text-[#b8ccf8]',
  ask: 'col-span-2 col-start-2 overflow-hidden',
  askInner: 'flex flex-wrap items-center justify-between gap-2 pt-2',
  error: 'text-[#b3191d] dark:text-[#ffb0b0]',
} as const;
