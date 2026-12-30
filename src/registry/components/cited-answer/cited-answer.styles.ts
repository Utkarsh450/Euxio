import { agentCard } from '@/registry/core/agent-status';

export const citedAnswerStyles = {
  root: `${agentCard} w-full max-w-lg p-5`,
  text: 'grid gap-3.5 text-[0.9375rem] leading-6.5 text-pretty',
  /* The sentence that the chosen source supports. */
  part: 'rounded-[4px] box-decoration-clone py-0.5 transition-colors duration-200 data-lit:bg-[#ffdc52]/75 dark:data-lit:bg-[#ffc81f]/38',
  cite: 'relative mx-0.5 inline-flex h-5 min-w-5 -translate-y-px cursor-pointer items-center justify-center rounded-full bg-[#4d7cdc]/12 px-1.5 align-middle text-xs leading-none font-medium text-[#3a62b8] dark:bg-[#4d7cdc]/30 dark:text-[#b8ccf8] tabular-nums transition-colors duration-150 outline-none before:absolute before:-inset-1 hover:bg-[#4d7cdc]/22 focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-[#4873cd] aria-pressed:text-white aria-pressed:shadow-[0_0_18px_-1px_rgb(77_124_220/0.7)] dark:aria-pressed:bg-[#4873cd] dark:aria-pressed:text-white',
  panel: 'mt-4 overflow-hidden rounded-2xl bg-muted text-sm leading-5.5',
  tabs: 'flex gap-1 overflow-x-auto p-1.5 [scrollbar-width:none]',
  tab: 'flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_1px_2px_rgb(0_0_0/0.08)] dark:aria-pressed:bg-foreground/12 dark:aria-pressed:shadow-none',
  number: 'text-xs font-medium tabular-nums opacity-65',
  site: 'max-w-40 truncate',
  source: 'px-4 pt-2 pb-4',
  head: 'flex items-center gap-2',
  title: 'min-w-0 grow truncate font-medium',
  open: 'relative flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground outline-none before:absolute before:-inset-1.5 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  quote: 'mt-1 text-pretty text-muted-foreground wrap-anywhere',
} as const;
