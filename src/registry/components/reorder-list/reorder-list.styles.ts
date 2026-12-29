export const reorderListStyles = {
  root: 'relative w-80 max-w-full',
  list: 'space-y-2',
  row: 'relative flex items-center gap-3 rounded-2xl border border-border bg-card py-1.5 pr-1.5 pl-3 text-card-foreground select-none',
  media: 'flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-xl *:size-full',
  text: 'min-w-0 grow',
  label: 'block truncate text-sm font-medium',
  detail: 'block truncate text-xs text-muted-foreground',
  handle:
    'flex size-11 shrink-0 cursor-grab touch-none items-center justify-center rounded-xl text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring active:cursor-grabbing',
  icon: 'size-4.5',
} as const;
