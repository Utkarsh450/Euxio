export const livingGlobeStyles = {
  root: 'relative isolate aspect-square w-full max-w-md cursor-grab touch-pan-y text-foreground select-none active:cursor-grabbing',
  layer: 'absolute inset-0',
  canvas: 'absolute inset-0 size-full',
  list: 'pointer-events-none absolute inset-0 overflow-hidden',
  place: 'absolute top-0 left-0 size-0 opacity-0',
  mark: 'absolute -top-1.25 -left-1.25 size-2.5 rounded-full bg-foreground ring-4 ring-foreground/20',
  button:
    'group/place pointer-events-auto absolute flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-card/92 px-3 text-[0.8125rem] font-medium whitespace-nowrap shadow-sm ring-1 ring-foreground/9 backdrop-blur-sm transition-[scale] duration-150 outline-none -translate-y-1/2 before:absolute before:-inset-1.5 hover:scale-104 focus-visible:ring-3 focus-visible:ring-ring left-3 in-data-[side=left]:right-3 in-data-[side=left]:left-auto',
  note: 'text-muted-foreground tabular-nums',
} as const;
