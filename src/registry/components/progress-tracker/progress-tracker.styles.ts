export const progressTrackerStyles = {
  root: 'relative w-full text-card-foreground',
  /* From the middle of the first mark to the middle of the last one. */
  line: 'absolute top-[11px] h-0.5 overflow-hidden rounded-full bg-secondary',
  fill: 'h-full origin-left bg-foreground rtl:origin-right',
  list: 'relative flex',
  item: 'flex min-w-0 flex-1 justify-center',
  step: 'group flex min-h-13 w-full flex-col items-center gap-2 rounded-lg px-0.5 text-center outline-none',
  button: 'cursor-pointer focus-visible:ring-3 focus-visible:ring-ring',
  /* The ring in the card's own color leaves a small gap in the line. */
  mark: 'relative flex size-6 shrink-0 items-center justify-center rounded-full ring-4 ring-card transition-[background-color,color,scale] duration-200',
  done: 'bg-foreground text-background motion-safe:group-[button]:group-hover:scale-112',
  current: 'bg-foreground text-background',
  visited: 'bg-secondary text-foreground motion-safe:group-[button]:group-hover:scale-112',
  upcoming: 'bg-secondary text-muted-foreground',
  problem: 'bg-destructive text-background',
  dot: 'size-2 rounded-full bg-current',
  check: 'size-3.5 fill-none stroke-current stroke-3',
  bang: 'text-xs font-semibold',
  label: 'max-w-full text-xs leading-4 text-muted-foreground transition-colors wrap-anywhere',
  labelOn: 'font-medium text-foreground',
  labelProblem: 'font-medium text-destructive',
} as const;
