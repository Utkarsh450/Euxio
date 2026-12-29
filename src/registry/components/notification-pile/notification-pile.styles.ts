export const notificationPileStyles = {
  root: 'w-84 max-w-full',
  list: 'relative',
  row: 'absolute inset-x-0 top-0 flex h-16 origin-bottom items-center gap-3 rounded-2xl border border-border bg-card pr-1.5 pl-3 text-sm text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.05),0_6px_16px_rgb(0_0_0/0.06)] select-none',
  movable: 'cursor-grab active:cursor-grabbing',
  icon: 'flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-muted *:size-full *:object-cover',
  text: 'min-w-0 flex-1',
  title: 'block truncate font-medium',
  detail: 'block truncate text-muted-foreground',
  time: 'text-xs text-muted-foreground tabular-nums',
  dismiss:
    'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 outline-none hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring',
  empty:
    'absolute inset-0 flex items-center justify-center gap-2 rounded-2xl text-sm text-muted-foreground outline-none',
  footer: 'flex h-14 items-end justify-center',
  more: 'flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium text-card-foreground transition-colors duration-150 outline-none hover:bg-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring',
  arrow: 'size-4 transition-transform duration-300 motion-reduce:transition-none',
  turned: 'rotate-180',
} as const;
