export const timelineStyles = {
  root: 'relative w-full',
  /* From the first dot down to the end of the last step. */
  rail: 'absolute top-2 bottom-0 left-[0.4375rem] w-0.5 overflow-hidden rounded-full bg-border rtl:right-[0.4375rem] rtl:left-auto',
  fill: 'size-full origin-top',
  /* The dots are measured against the list, so an item must not be positioned. */
  item: 'grid grid-cols-[1rem_minmax(0,1fr)] gap-x-5 pb-12 last:pb-0',
  dot: 'relative mt-1 size-4 rounded-full border-2 border-border bg-background transition-[border-color,scale] duration-300 group-data-reached/step:scale-110 group-data-reached/step:border-(--line) motion-reduce:transition-none',
  core: 'absolute inset-0.5 scale-0 rounded-full bg-(--line) transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-reached/step:scale-100 motion-reduce:transition-none',
  when: 'text-sm font-medium text-muted-foreground tabular-nums',
  title:
    'mt-0.5 text-xl leading-tight font-semibold tracking-[-0.02em] text-muted-foreground transition-colors duration-300 group-data-reached/step:text-foreground',
  content: 'mt-2 text-base text-pretty text-muted-foreground',
} as const;
