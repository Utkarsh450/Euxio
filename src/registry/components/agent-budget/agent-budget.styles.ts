import { agentCard } from '@/registry/core/agent-status';

export const agentBudgetStyles = {
  root: `${agentCard} w-full max-w-md p-5 text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  title: 'truncate text-[0.9375rem] font-medium',
  amount: 'mt-3 flex items-baseline gap-2',
  spent: 'text-[1.75rem] leading-8 font-medium tracking-[-0.02em] tabular-nums',
  limit: 'text-muted-foreground tabular-nums',
  track: 'mt-3 mb-4 flex h-3 gap-0.5 overflow-hidden rounded-full bg-foreground/10',
  piece: 'h-full min-w-0.5',
  state: 'ml-auto self-center rounded-full px-2.5 text-[0.8125rem] leading-6 font-medium',
  swatch: 'size-2.5 shrink-0 rounded-full',
  list: 'rounded-2xl bg-muted px-4 py-2',
  line: 'flex min-h-9 items-center gap-2',
  label: 'min-w-0 truncate',
  note: 'min-w-0 shrink-0 text-[0.8125rem] text-muted-foreground tabular-nums',
  cost: 'ml-auto shrink-0 pl-2 tabular-nums',
  ask: 'pt-4',
  question: 'font-medium text-pretty',
  hint: 'text-pretty text-muted-foreground',
  actions: 'mt-4 flex flex-wrap items-center gap-2',
  stop: 'mr-auto -ml-3.5',
} as const;
