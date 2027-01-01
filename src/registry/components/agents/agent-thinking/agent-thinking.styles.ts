export const agentThinkingStyles = {
  root: 'w-full max-w-md text-sm leading-5.5',
  button:
    'group/think flex min-h-9 cursor-pointer items-center gap-2 rounded-lg pr-2 text-left text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  label: 'font-medium',
  time: 'tabular-nums',
  arrow:
    'size-4 transition-transform duration-200 group-aria-expanded/think:rotate-90 motion-reduce:transition-none',
  clip: 'overflow-clip',
  /* While it thinks, only the last few lines are in sight, and the older ones fade away. */
  window: 'relative h-29 overflow-hidden mask-t-from-55%',
  flow: 'absolute inset-x-0 bottom-0',
  list: 'ml-2 border-l border-border pl-4.5',
  thought: 'pb-2 text-pretty wrap-anywhere text-muted-foreground last:pb-0',
  latest: 'text-foreground',
} as const;
