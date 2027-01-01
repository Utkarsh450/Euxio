import { agentCard } from '@/registry/core/agent-status';

export const agentMapStyles = {
  root: `${agentCard} @container w-full max-w-3xl overflow-clip text-sm leading-5.5`,
  head: 'flex items-baseline justify-between gap-3 px-5 pt-4.5',
  title: 'truncate text-[0.9375rem] font-medium',
  rate: 'shrink-0 text-muted-foreground tabular-nums',
  board:
    'relative isolate flex flex-col gap-5 pt-3 pr-5 pb-6 pl-11 @2xl:flex-row @2xl:pt-4 @2xl:pl-5 @2xl:justify-between @2xl:gap-14',
  lines: 'pointer-events-none absolute inset-0 -z-1 overflow-visible',
  line: 'fill-none stroke-foreground/18 stroke-[1.5] transition-[stroke,opacity] duration-200 data-lit:stroke-[#4d7cdc] data-dim:opacity-45',
  /* A call. It is square, and keeps standing upright around every turn. */
  pixel:
    'fill-foreground/45 [offset-rotate:0deg] motion-safe:animate-[agent-map-call_linear_infinite] motion-reduce:hidden data-lit:fill-[#4d7cdc]',
  column: 'flex min-w-0 flex-col gap-2.5 @2xl:justify-center',
  columnTitle: 'text-[0.8125rem] leading-5 text-muted-foreground @2xl:h-5',
  nodes: 'flex flex-col gap-2.5 @2xl:my-auto',
  node: 'flex h-14 min-w-0 cursor-pointer items-center gap-2.5 rounded-2xl bg-card pr-3 pl-2 text-left shadow-[0_0_0_1px_rgb(0_0_0/0.09),0_1px_2px_rgb(0_0_0/0.05)] transition-[box-shadow,opacity,background-color] duration-200 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring data-near:shadow-[0_0_0_1.5px_#a6bef0] aria-pressed:shadow-[0_0_0_2px_#4d7cdc,0_0_22px_rgb(77_124_220/0.5)] dark:bg-[color-mix(in_oklab,var(--color-card),white_5%)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)] dark:data-near:shadow-[0_0_0_1.5px_#4d7cdc] dark:aria-pressed:shadow-[0_0_0_2px_#4d7cdc,0_0_22px_rgb(77_124_220/0.5)]',
  icon: 'flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-muted *:[svg]:size-4.5',
  label: 'block truncate leading-5 font-medium',
  role: 'block truncate text-[0.8125rem] leading-4.5 text-muted-foreground',
  mark: 'ml-auto',
  detail: 'border-t border-border/70 bg-muted/70',
  about: 'grid gap-x-8 gap-y-4 px-5 py-4 @lg:grid-cols-2',
  doing: 'mt-1 text-pretty',
  hint: 'px-5 py-4 text-muted-foreground',
  talks: 'grid content-start gap-1',
  talk: 'flex items-center gap-2',
  verb: 'text-muted-foreground',
  count: 'ml-auto text-muted-foreground tabular-nums',
} as const;
