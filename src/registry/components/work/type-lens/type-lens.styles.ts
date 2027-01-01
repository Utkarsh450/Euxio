import { agentCard } from '@/registry/core/agent-status';

/** `--lens` is the color of the frame. Change it with a class or a style. */
export const typeLensStyles = {
  root: 'w-full max-w-sm text-[0.8125rem] leading-5 [--lens:#4873cd]',
  frame: 'relative',
  layer: 'pointer-events-none absolute inset-0',
  part: 'pointer-events-auto absolute cursor-help rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-(--lens)/60 focus-visible:ring-offset-4 focus-visible:ring-offset-transparent',
  outline: 'absolute rounded-[3px] bg-(--lens)/10 shadow-[0_0_0_1.5px_var(--lens)]',
  corner: 'absolute size-1.75 bg-white shadow-[0_0_0_1.5px_var(--lens)]',
  card: `${agentCard} mt-3`,
  head: 'flex items-center gap-3 p-3',
  sample:
    'flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-[0.625rem] bg-foreground/5 text-xl',
  names: 'min-w-0 grow',
  name: 'truncate text-xs text-muted-foreground',
  family: 'truncate text-sm font-medium',
  facts: 'grid grid-cols-4 border-t border-border/60 px-3 py-2.5',
  label: 'text-xs text-muted-foreground',
  value: 'font-medium whitespace-nowrap tabular-nums',
  foot: 'flex min-h-11 items-center gap-2 border-t border-border/60 px-3 py-2',
  dots: 'flex -space-x-1.5 *:size-5 *:rounded-full *:shadow-[0_0_0_1.5px_var(--card),inset_0_0_0_1px_rgb(128_128_128/0.35)]',
  contrast: 'grow',
  grade: 'inline-flex items-center gap-1 text-xs font-medium *:[svg]:size-3.5',
  good: 'text-emerald-800 dark:text-emerald-300',
  bad: 'text-red-700 dark:text-red-300',
  unknown: 'text-xs text-muted-foreground',
  empty: 'px-3 py-3.5 text-muted-foreground',
} as const;
