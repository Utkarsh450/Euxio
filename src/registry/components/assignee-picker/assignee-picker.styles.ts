export const assigneePickerStyles = {
  root: 'relative w-fit max-w-full',
  trigger:
    'flex h-12 cursor-pointer items-center gap-2 rounded-full bg-secondary pr-3.5 pl-2 text-sm font-medium text-secondary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
  /* Clipped sideways, so a circle that leaves never pokes out of the button. */
  avatars: 'flex items-center overflow-x-clip',
  avatar:
    'flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-foreground text-xs font-medium text-background *:size-full *:object-cover',
  stacked: 'ring-2 ring-secondary',
  /* The circle is wider than its place, so it overlaps the one before it. */
  slot: 'flex shrink-0 justify-end',
  placeholderSlot: 'shrink-0 overflow-hidden',
  more: 'bg-muted text-foreground tabular-nums',
  placeholder: 'flex w-max items-center gap-2 pl-2',
  icon: 'size-4.5',
  chevron: 'size-4 shrink-0 text-muted-foreground transition-transform duration-200',
  chevronOpen: 'rotate-180',
  list: 'absolute top-full z-20 mt-2 max-h-72 w-64 overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-1.5 text-card-foreground shadow-lg',
  start: 'left-0 origin-top-left',
  center: 'left-1/2 origin-top -translate-x-1/2',
  row: 'group relative flex min-h-13 cursor-pointer items-center gap-3 rounded-xl px-2.5 transition-colors select-none hover:bg-secondary has-focus-visible:bg-secondary has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset',
  text: 'min-w-0 grow',
  name: 'block truncate text-sm font-medium',
  detail:
    'block truncate text-xs text-muted-foreground group-hover:text-secondary-foreground group-has-focus-visible:text-secondary-foreground',
  box: 'flex size-5 shrink-0 items-center justify-center rounded-md border-2 border-input text-background transition-colors group-has-checked:border-foreground group-has-checked:bg-foreground',
  check:
    'size-3.5 scale-50 stroke-3 opacity-0 transition duration-200 group-has-checked:scale-100 group-has-checked:opacity-100',
} as const;
