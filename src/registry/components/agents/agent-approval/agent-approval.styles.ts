import { agentCard } from '@/registry/core/agent-status';

/** One white card. Below its first line is the request, which slides away when it is decided. */
export const agentApprovalStyles = {
  root: `${agentCard} w-full max-w-md text-sm leading-5.5 outline-none focus-visible:ring-2 focus-visible:ring-ring`,
  head: 'flex min-h-11 items-center gap-2 py-2 pr-2.5 pl-4',
  who: 'flex min-w-0 grow items-center gap-2 text-muted-foreground',
  whoName: 'min-w-0 truncate',
  result: 'min-w-0 grow',
  resultTitle: 'font-medium text-pretty wrap-anywhere',
  note: 'text-muted-foreground text-pretty wrap-anywhere',
  time: 'flex shrink-0 items-center gap-1.5 text-[0.8125rem] text-muted-foreground tabular-nums',
  ring: 'size-3.5 -rotate-90',
  ringTrack: 'stroke-foreground/15',
  /* It shows how much time is left, so it moves with the seconds and not on its own. */
  ringLeft:
    'stroke-current transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none',
  toggle:
    'relative flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none before:absolute before:-inset-2 hover:bg-foreground/7 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  chevron: 'size-4 transition-transform duration-200 motion-reduce:transition-none',
  chevronOpen: 'rotate-180',
  clip: 'overflow-clip rounded-b-[20px]',
  request: 'flex gap-3 px-4 pt-1 pb-3',
  tile: 'flex size-9 shrink-0 items-center justify-center rounded-[0.625rem] shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_1px_2px_rgb(0_0_0/0.06)] dark:bg-foreground/5 dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.18)] *:[svg]:size-4.5',
  heading: 'min-w-0 grow',
  /* Nothing is cut off here: people have to see all of what they agree to. */
  title: 'text-[0.9375rem] font-medium text-pretty wrap-anywhere',
  target: 'text-muted-foreground text-pretty wrap-anywhere',
  risky:
    'mt-1.5 inline-flex h-5.5 items-center gap-1 rounded-md bg-red-500/10 pr-2 pl-1.5 text-[0.8125rem] font-medium text-red-700 dark:text-red-300 *:[svg]:size-3.5',
  effect: 'mx-4 border-t border-border/60 py-3 text-pretty wrap-anywhere',
  command: 'px-4 pb-3',
  code: 'max-h-44',
  lines: 'mt-1.5 text-[0.8125rem] text-muted-foreground',
  form: 'px-4 pb-3',
  /* 16 pixels on touch screens, or iPhones zoom in. */
  field:
    'block w-full resize-none rounded-lg border border-input bg-background px-4 py-2.5 text-sm leading-5.5 outline-none placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/40 pointer-coarse:text-base',
  mono: 'max-h-60 min-h-24 field-sizing-content font-mono text-xs',
  formActions: 'mt-2.5 flex items-center justify-end gap-1.5',
  hint: 'mr-auto text-[0.8125rem] text-muted-foreground pointer-coarse:hidden',
  error:
    'mx-4 mb-3 flex gap-2 rounded-lg bg-red-500/8 px-4 py-2.5 text-red-700 dark:text-red-300 *:[svg]:mt-0.5 *:[svg]:size-4 *:[svg]:shrink-0',
  errorText: 'min-w-0 wrap-anywhere',
  actions: 'flex items-center gap-1.5 border-t border-border/60 p-3',
  space: 'grow',
} as const;
