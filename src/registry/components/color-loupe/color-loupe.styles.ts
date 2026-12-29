import { agentCard } from '@/registry/core/agent-status';

export const colorLoupeStyles = {
  root: 'w-full max-w-sm text-[0.8125rem] leading-5',
  surface:
    'relative block w-full cursor-none touch-none rounded-2xl outline-none select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-disabled:cursor-default',
  picture: 'pointer-events-none block h-auto w-full rounded-2xl bg-muted object-cover',
  /* It is centered on the pixel. For a finger it stands above it. */
  loupe: 'pointer-events-none absolute top-0 left-0 z-20',
  lens: 'relative -mt-15 -ml-15 flex size-30 items-end justify-center overflow-hidden rounded-full bg-muted shadow-[0_0_0_3px_#fff,0_0_0_3.5px_rgb(0_0_0/0.25),0_12px_30px_rgb(0_0_0/0.35)]',
  lensAbove: '-mt-36',
  pixels: 'absolute inset-0 size-full',
  value:
    'relative mb-3.5 rounded-md bg-black/75 px-1.5 py-0.5 font-mono text-[0.6875rem] leading-4 text-white',
  panel: `${agentCard} mt-3 p-2.5`,
  problem: 'px-1 py-2 text-pretty text-muted-foreground',
  current: 'flex min-h-9 items-center gap-2.5',
  swatch:
    'size-9 shrink-0 rounded-[0.625rem] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]',
  code: 'min-w-0 grow truncate font-mono text-xs',
  empty: 'px-1 text-muted-foreground',
  foot: 'mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-border/60 pt-2.5',
  kept: 'flex items-center gap-1.5',
  chip: 'relative size-6 cursor-pointer rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)] outline-none before:absolute before:-inset-x-0.75 before:-inset-y-2.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-card dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]',
  formats: 'flex rounded-lg bg-foreground/6 p-0.5',
  format:
    'relative flex h-6 cursor-pointer items-center rounded-md px-1.25 text-[0.6875rem] font-medium text-muted-foreground transition-colors duration-150 before:absolute before:-inset-y-2 before:inset-x-0 hover:text-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-ring dark:has-checked:bg-foreground/15',
} as const;
