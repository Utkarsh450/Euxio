import { agentCard } from '@/registry/core/agent-status';

export const agentBrowserStyles = {
  root: `${agentCard} w-full max-w-xl overflow-clip text-sm leading-5.5`,
  bar: 'flex h-11 items-center gap-2 border-b border-border/70 px-3',
  address:
    'mx-auto flex h-7 max-w-[70%] min-w-0 items-center gap-1.5 rounded-full bg-foreground/5 px-3 text-xs text-muted-foreground',
  page: 'relative isolate overflow-hidden bg-background',
  /* The rim shines while the agent has the page. */
  rim: 'pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_0_2px_var(--pointer),inset_0_0_28px_-4px_var(--pointer)] transition-opacity duration-300',
  pointer: 'pointer-events-none absolute top-0 left-0 z-20 size-full',
  arrow: 'size-5 drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]',
  name: 'absolute top-4.5 left-3.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap text-white shadow-sm',
  ring: 'absolute -top-4 -left-4 size-9 rounded-full border-2',
  foot: 'flex min-h-13 items-center gap-2.5 border-t border-border/70 py-2 pr-2.5 pl-3.5',
  action: 'min-w-0 grow text-pretty',
} as const;
