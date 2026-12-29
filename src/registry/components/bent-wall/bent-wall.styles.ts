export const bentWallStyles = {
  root: 'relative isolate min-h-80 w-full cursor-grab touch-pan-y overflow-hidden bg-muted/60 select-none perspective-[900px] active:cursor-grabbing data-open:cursor-default',
  list: 'absolute inset-0 transform-3d',
  tile: 'absolute top-1/2 left-1/2 aspect-[6/5] w-(--tile) overflow-hidden rounded-3xl bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08),0_14px_34px_-18px_rgb(0_0_0/0.35)] ring-1 ring-border/60 will-change-transform [--tile:clamp(11rem,34cqw,15.5rem)] focus-within:z-1 data-open:z-1',
  content: 'flex size-full items-center justify-center',
  open: 'absolute inset-0 cursor-[inherit] rounded-3xl outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset',
  /* The edges of the view fade, so tiles come and go softly. */
  edge: 'pointer-events-none absolute inset-0 z-1 shadow-[inset_0_0_60px_20px_var(--color-background)] opacity-70 transition-opacity duration-300 data-open:opacity-0',
  close:
    'absolute top-3 left-3 z-2 flex size-11 cursor-pointer items-center justify-center rounded-full bg-card text-card-foreground shadow-md ring-1 ring-border transition-[opacity,scale] duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring starting:scale-75 starting:opacity-0',
} as const;
