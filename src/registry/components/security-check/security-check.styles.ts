import { agentCard } from '@/registry/core/agent-status';

export const securityCheckStyles = {
  root: `${agentCard} w-full max-w-md p-5 text-sm leading-5.5 [--shield:#12a150]`,
  head: 'mb-4 flex items-center gap-3.5',
  shield: 'h-11 shrink-0 overflow-visible',
  track: 'fill-none stroke-[#f5a300]',
  piece: 'fill-none stroke-(--shield)',
  check: 'fill-none stroke-card',
  title: 'text-[0.9375rem] font-medium outline-none',
  account: 'block truncate text-[0.8125rem] leading-5 text-muted-foreground',
  count:
    'ml-auto shrink-0 self-start rounded-full px-2.5 text-[0.8125rem] leading-6 font-medium tabular-nums',
  list: 'divide-y divide-border/70 rounded-2xl bg-muted px-4',
  issue: 'flex min-h-16 items-center gap-3 py-2.5',
  label: 'block text-pretty transition-colors duration-200',
  solvedLabel: 'text-muted-foreground',
  note: 'block text-[0.8125rem] leading-5 text-pretty text-muted-foreground',
  side: 'ml-auto shrink-0',
  done: 'ml-auto flex h-9 shrink-0 items-center gap-1.5 font-medium text-[#0b6b35] dark:text-[#8ff0b8] *:[svg]:text-(--shield)',
  error: 'pb-3 text-[0.8125rem] leading-5 text-destructive',
} as const;
