export const componentPageStyles = {
  /* From 1400 pixels on, the current deals stand beside everything else. */
  root: 'min-[1400px]:grid min-[1400px]:grid-cols-[minmax(0,1fr)_18rem] min-[1400px]:gap-x-8',
  main: 'min-w-0',
  actions: 'flex shrink-0 items-center gap-1',
  step: 'group hover-pop inline-flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-secondary hover:text-foreground max-sm:hidden',
  stepIcon: 'size-4',

  head: 'flex items-start justify-between gap-4',
  name: 'text-[clamp(1.875rem,2.6vw,2.375rem)] leading-tight font-semibold tracking-[-0.03em] text-balance',
  description: 'mt-1.5 text-body text-pretty text-muted-foreground',

  bar: 'mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-2',
  views: 'inline-flex rounded-full bg-muted p-1',
  view: 'inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-small font-medium text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm dark:aria-pressed:bg-secondary',
  viewIcon: 'size-4',
  seasonToggle:
    'inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground',

  /* On top of what follows, because a menu may open over the edge. */
  frame: 'relative z-10 mt-3 h-[clamp(26rem,58dvh,36rem)] rounded-[26px] bg-muted p-1.5',
  /* Faint dots, strongest behind the component, so a small one doesn't stand in an empty box. */
  stage:
    'relative h-full rounded-[20px] border border-border/60 bg-background text-foreground before:pointer-events-none before:absolute before:inset-0 before:rounded-[20px] data-[backdrop=dots]:before:bg-[radial-gradient(light-dark(#c2c2c9,#4c4c52)_1px,transparent_1.6px)] data-[backdrop=dots]:before:bg-size-[20px_20px] data-[backdrop=dots]:before:mask-[radial-gradient(closest-side,#000,transparent)] data-[backdrop=glow]:before:bg-[radial-gradient(60%_80%_at_20%_0%,light-dark(#ffd9c2,#5a2410),transparent),radial-gradient(60%_80%_at_85%_100%,light-dark(#c4dcff,#10305e),transparent)] data-[backdrop=grid]:before:bg-[linear-gradient(light-dark(#e4e4e9,#27272a)_1px,transparent_1px),linear-gradient(90deg,light-dark(#e4e4e9,#27272a)_1px,transparent_1px)] data-[backdrop=grid]:before:bg-size-[32px_32px] data-[backdrop=grid]:before:mask-[radial-gradient(closest-side,#000_30%,transparent)]',
  room: 'relative mx-auto h-full rounded-[20px] transition-[width] duration-200 ease-out-soft',
  reset:
    'inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-small text-muted-foreground transition-colors duration-150 hover:bg-secondary hover:text-foreground max-sm:min-h-11',
  hint: 'mt-3 text-center text-small text-pretty text-muted-foreground',
  replay: 'absolute top-2 right-2 z-10',
  replayButton:
    'group inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground',
  replayFace:
    'inline-flex size-8 items-center justify-center rounded-full border border-border bg-card transition duration-200 group-hover:bg-foreground group-hover:text-background group-active:scale-95',
  replayIcon: 'size-3.5 transition-transform duration-500 ease-out-soft',

  /* The deals follow along while you read. On a low screen they scroll by themselves. */
  rail: 'mt-10 min-w-0 min-[1400px]:sticky min-[1400px]:top-23 min-[1400px]:-m-1 min-[1400px]:max-h-[calc(100dvh-6rem)] min-[1400px]:self-start min-[1400px]:overflow-y-auto min-[1400px]:overscroll-contain min-[1400px]:p-1 [scrollbar-width:none]',

  about: 'mt-8 space-y-4',
  part: 'relative min-w-0 rounded-[26px] bg-[light-dark(#f5f5f7,#121214)] p-1.5',
  partHead: 'flex min-h-13 items-center gap-2 pr-1 pb-1.5 pl-3.5',
  partTitle: 'mr-auto text-body font-medium',
  partBody: 'rounded-[20px] bg-background p-2',
  /* The rows come from the demo. Here each one gets a surface of its own. */
  settings:
    'grid gap-2 text-small sm:grid-cols-2 [&_[data-settings]>*]:min-h-12 [&_[data-settings]>*]:min-w-0 [&_[data-settings]>*]:rounded-[14px] [&_[data-settings]>*]:bg-[light-dark(#f5f5f7,#121214)] [&_[data-settings]>*]:px-3.5 [&>*]:min-h-12 [&>*]:min-w-0 [&>*]:rounded-[14px] [&>*]:bg-[light-dark(#f5f5f7,#121214)] [&>*]:px-3.5 [&_[data-settings]>button]:text-left [&_[data-settings]>p]:col-span-full [&_[data-settings]>p]:flex [&_[data-settings]>p]:items-center',

  facts: 'grid grid-cols-2 gap-2 md:grid-cols-4',
  fact: 'flex min-h-18 min-w-0 flex-col justify-center rounded-[14px] bg-[light-dark(#f5f5f7,#121214)] px-3.5 py-2.5',
  factName: 'text-caption text-muted-foreground',
  factValue: 'text-body font-medium tabular-nums wrap-anywhere',
  factsWaiting:
    'h-38 animate-pulse rounded-[14px] bg-secondary/60 motion-reduce:animate-none md:h-18',
  quiet: 'px-1.5 text-small text-muted-foreground',

  related: 'grid gap-1.5 sm:grid-cols-3',
  relatedLink:
    'group block h-full rounded-[20px] bg-background p-1.5 transition-colors duration-200 -outline-offset-3! hover:bg-[light-dark(#ebebee,#1b1b1e)]',
  relatedFrame: 'block overflow-hidden rounded-[15px]',
  relatedPicture:
    'aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out-soft motion-safe:group-hover:scale-104',
  relatedWords: 'block px-2 pt-3 pb-2.5',
  relatedName: 'block truncate text-small font-medium',
  relatedText: 'mt-0.5 line-clamp-2 text-caption text-pretty text-muted-foreground',

  fileIcon: 'pointer-events-none absolute left-3 size-4 text-muted-foreground',
  fileArrow: 'pointer-events-none absolute right-3 size-4 text-muted-foreground',
  fileSelect:
    'min-h-11 w-full max-w-72 min-w-0 cursor-pointer appearance-none truncate rounded-[14px] bg-transparent pr-9 pl-9 font-mono text-base sm:text-[0.8125rem]',
  file: 'relative flex min-h-10 min-w-0 items-center rounded-[14px] bg-background text-small',
  copy: 'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[14px] bg-background text-muted-foreground transition-colors duration-150 hover:text-foreground',

  frameworkNote: 'px-4 pt-3 pb-2 text-small text-muted-foreground',

  props: 'overflow-hidden rounded-[20px] bg-background',
  propsScroll: 'overflow-x-auto -outline-offset-3!',
  table: 'w-full min-w-[44rem] border-collapse text-left text-small',
  headCell: 'bg-muted px-4 py-3 font-medium text-muted-foreground',
  cell: 'border-t border-border/60 px-4 py-3.5 align-top',
  prop: 'font-mono text-[0.8125rem] font-medium',
  required: 'ml-2 text-caption font-normal text-muted-foreground',
  type: 'font-mono text-[0.8125rem] text-muted-foreground wrap-anywhere',
  value: 'rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.8125rem] wrap-anywhere',

  waiting:
    'h-full min-h-40 animate-pulse rounded-[20px] bg-secondary/60 motion-reduce:animate-none',
  failed:
    'flex h-full min-h-40 flex-col items-center justify-center gap-3 p-6 text-center text-small',
  retry:
    'hover-lift inline-flex min-h-11 cursor-pointer items-center rounded-full bg-secondary px-5 text-small font-medium',

  next: 'mt-14 grid gap-2 border-t border-border/60 pt-6 sm:grid-cols-2',
  nextLink:
    'group flex min-h-18 items-center gap-3 rounded-[20px] px-4 transition-colors duration-200 hover:bg-muted',
  nextRight: 'sm:flex-row-reverse sm:text-right',
  nextLabel: 'block text-caption text-muted-foreground',
  nextName: 'block text-body font-medium',
  nextIcon: 'size-4 shrink-0 text-muted-foreground',
} as const;
