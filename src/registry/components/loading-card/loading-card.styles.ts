export const loadingCardStyles = {
  root: 'grid w-72 max-w-full overflow-hidden rounded-2xl bg-card text-card-foreground ring-1 ring-border',
  /* The placeholder and the content share one place, so the card keeps its height. */
  layer: 'min-w-0 [grid-area:1/1]',
  pulse: 'motion-safe:animate-pulse',
  media: 'aspect-[16/9] w-full bg-foreground/10',
  body: 'space-y-2.5 p-5',
  title: 'h-4 w-3/5 rounded-full bg-foreground/10',
  line: 'h-3 rounded-full bg-foreground/10',
} as const;
