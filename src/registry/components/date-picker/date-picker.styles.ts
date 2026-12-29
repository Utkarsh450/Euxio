export const datePickerStyles = {
  root: 'relative w-fit max-w-full',
  trigger:
    'flex h-12 cursor-pointer items-center gap-2.5 rounded-full bg-secondary pr-5 pl-4 text-sm font-medium text-secondary-foreground outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50',
  triggerIcon: 'size-4.5 shrink-0 text-muted-foreground',
  popup:
    'absolute top-full z-20 mt-2 w-76 rounded-2xl border border-border bg-card p-2.5 text-card-foreground shadow-lg',
  start: 'left-0 origin-top-left',
  center: 'left-1/2 origin-top -translate-x-1/2',
  end: 'right-0 origin-top-right',
  header: 'flex h-11 items-center justify-between',
  title: 'text-sm font-semibold',
  arrow:
    'inline-flex size-11 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-30',
  arrowIcon: 'size-4.5 rtl:rotate-180',
  /* Room for the names and six weeks. A month that leaves slides out inside this window. */
  window: 'relative h-67 overflow-clip',
  month: 'absolute inset-0',
  table: 'w-full table-fixed border-collapse text-center text-sm tabular-nums',
  weekday: 'h-7 text-xs font-normal text-muted-foreground',
  cell: 'h-10 p-0',
  day: 'relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:line-through aria-disabled:opacity-40 aria-disabled:hover:bg-transparent',
  outside: 'text-muted-foreground',
  today:
    'font-semibold after:absolute after:bottom-1.5 after:size-1 after:rounded-full after:bg-current',
  selected: 'bg-foreground font-semibold text-background hover:bg-foreground',
  footer: 'mt-1 flex justify-between border-t border-border pt-1.5',
  action:
    'min-h-11 cursor-pointer rounded-full px-4 text-sm font-medium outline-none transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40',
} as const;
