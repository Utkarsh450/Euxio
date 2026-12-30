import { agentCard } from '@/registry/core/agent-status';

export const modelPickerStyles = {
  root: `${agentCard} m-0 w-full max-w-md min-w-0 border-0 p-1.5 text-sm leading-5.5`,
  legend: 'float-left w-full px-2.5 pt-1.5 pb-2 text-[0.9375rem] font-medium',
  option:
    'group/model relative isolate clear-both flex cursor-pointer items-start gap-3 rounded-[14px] p-2.5 has-disabled:cursor-not-allowed has-focus-visible:ring-2 has-focus-visible:ring-ring',
  radio:
    'absolute inset-0 m-0 size-full cursor-[inherit] appearance-none rounded-[inherit] outline-none',
  /* One frame for all of them. It glides to the one you choose. */
  frame:
    'pointer-events-none absolute inset-0 -z-1 rounded-[14px] bg-[#4d7cdc]/8 shadow-[inset_0_0_0_1.5px_#4d7cdc,0_0_22px_-6px_rgb(77_124_220/0.7)] dark:bg-[#4d7cdc]/14',
  words: 'min-w-0 grow',
  name: 'block font-medium',
  text: 'block text-[0.8125rem] leading-5 text-pretty text-muted-foreground',
  locked: 'opacity-55',
  facts: 'grid shrink-0 justify-items-end gap-y-0.5 text-xs text-muted-foreground',
  meter: 'flex items-center gap-1.5',
  bars: 'flex gap-0.5',
  bar: 'h-2.5 w-1 rounded-full bg-foreground/14 transition-colors duration-200',
  full: 'bg-foreground/75 group-has-checked/model:bg-[#4d7cdc] dark:group-has-checked/model:bg-[#8fb0f2]',
  price: 'tabular-nums',
} as const;
