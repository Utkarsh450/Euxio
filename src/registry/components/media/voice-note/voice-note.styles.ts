export const voiceNoteStyles = {
  root: '@container relative flex w-80 max-w-full flex-col items-center',
  pill: 'flex h-14 max-w-full overflow-hidden rounded-full bg-secondary text-secondary-foreground transition-shadow duration-300 hover:shadow-lg has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring',
  record:
    'group flex size-full cursor-pointer touch-none items-center justify-center font-medium outline-none! select-none [-webkit-touch-callout:none] disabled:cursor-not-allowed disabled:opacity-50',
  content: 'flex w-full items-center justify-center gap-3 px-5 whitespace-nowrap',
  /* A fixed width, so the wave does not stretch while the pill opens around it. */
  listening: 'flex w-[min(18.75rem,100cqw)] shrink-0 items-center gap-3 px-6 whitespace-nowrap',
  icon: 'size-5 shrink-0',
  mic: 'size-5 shrink-0 [&>rect]:fill-current transition-transform duration-200 motion-safe:group-hover:-rotate-8 motion-safe:group-hover:scale-120',
  signal: 'relative flex size-2.5 shrink-0 items-center justify-center',
  dot: 'size-2.5 rounded-full bg-destructive opacity-40 transition-[scale,opacity] duration-200',
  dotLive: 'animate-pulse opacity-100 motion-reduce:animate-none',
  cancel: 'absolute size-5 text-destructive transition-[scale,opacity] duration-200',
  gone: 'scale-40 animate-none opacity-0',
  player: 'flex w-[min(18.75rem,100cqw)] shrink-0 items-center gap-3 pr-1.5 pl-1.5',
  playerButton:
    'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition duration-200 motion-safe:hover:scale-110 hover:bg-background/40 focus-visible:bg-background/60',
  playButton:
    'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background outline-none transition duration-200 active:scale-95 motion-safe:hover:scale-105',
  playIcon: 'size-4.5 fill-current',
  liveWave: 'relative h-8 min-w-0 grow overflow-hidden mask-l-from-90%',
  strip: 'absolute inset-0 will-change-transform',
  liveBar: 'absolute top-1/2 w-[3px] -translate-y-1/2 rounded-full bg-current',
  wave: 'relative h-8 min-w-0 grow',
  unplayed: 'absolute inset-0 flex items-center justify-between opacity-35',
  played: 'absolute inset-0 flex items-center justify-between',
  bar: 'w-[3px] shrink-0 rounded-full bg-current',
  time: 'shrink-0 text-sm tabular-nums',
  playerTime: 'shrink-0 text-sm tabular-nums opacity-75',
  hintText: 'transition-opacity duration-300 starting:opacity-0',
  hint: 'absolute top-full mt-3 w-72 max-w-full text-center text-sm text-balance text-muted-foreground',
  /* Usually the microphone is ready sooner, and nobody needs to read this. */
  hintLate: 'delay-500',
  error: 'text-destructive',
} as const;
