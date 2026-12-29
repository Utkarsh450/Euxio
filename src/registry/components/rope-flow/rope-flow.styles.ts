export const ropeFlowStyles = {
  root: '@container relative isolate min-h-96 w-full overflow-hidden text-foreground',
  layer: 'pointer-events-none absolute inset-0 -z-1',
  canvas: 'absolute inset-0 size-full',
  /* Hidden until it has its place, or all cards would lie in one corner first. */
  step: 'invisible absolute top-0 left-0',
  card: 'flex h-14 w-37 items-center gap-2.5 rounded-2xl bg-card pr-3 pl-2 text-left @xl:w-42 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08),0_10px_22px_-14px_rgb(0_0_0/0.4)] ring-1 ring-border transition-[box-shadow,opacity] duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring data-[state=running]:ring-2 data-[state=running]:ring-(--flow) data-[state=skipped]:opacity-55',
  movable: 'cursor-grab touch-none active:cursor-grabbing',
  icon: 'relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted *:[svg]:size-4.5',
  badge:
    'absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full text-white ring-2 ring-card transition-[scale,opacity] duration-200 starting:scale-50 starting:opacity-0',
  label: 'block truncate text-sm leading-tight font-medium',
  note: 'mt-0.5 block truncate text-xs text-muted-foreground',
} as const;
