export const ropeFlowStyles = {
  root: '@container relative isolate min-h-96 w-full overflow-hidden text-foreground',
  layer: 'pointer-events-none absolute inset-0 -z-1',
  canvas: 'absolute inset-0 size-full',
  /* Hidden until it has its place, or all cards would lie in one corner first. */
  step: 'invisible absolute top-0 left-0',
  card: 'flex h-15 w-38 items-center gap-2.5 rounded-[18px] bg-card pr-3 pl-2 text-left @xl:w-44 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05),0_4px_12px_rgb(0_0_0/0.05)] ring-1 ring-foreground/9 transition-[box-shadow,opacity] duration-200 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring data-[state=running]:ring-2 data-[state=running]:ring-(--flow) data-[state=skipped]:opacity-55',
  movable: 'cursor-grab touch-none active:cursor-grabbing',
  icon: 'relative flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted *:[svg]:size-4.5',
  badge:
    'absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full text-white ring-2 ring-card transition-[scale,opacity] duration-200 starting:scale-50 starting:opacity-0',
  label: 'block truncate text-sm leading-5 font-medium',
  note: 'block truncate text-[0.8125rem] leading-5 text-muted-foreground',
} as const;
