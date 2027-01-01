export const contextMenuStyles = {
  /* A long press opens the menu, so it must not also select text. */
  area: 'touch-manipulation [-webkit-touch-callout:none] pointer-coarse:select-none',
  layer: 'fixed z-50',
  menu: 'w-56 rounded-2xl border border-border bg-card text-card-foreground shadow-[0_16px_40px_-12px_rgb(0_0_0/0.35)]',
  submenu: 'absolute -top-1.5 z-1 w-48',
  right: 'left-[calc(100%-2px)]',
  left: 'right-[calc(100%-2px)]',
  list: 'relative p-1.5 outline-none',
  glow: 'pointer-events-none absolute inset-x-1.5 top-0 rounded-[10px] bg-foreground/8 dark:bg-foreground/12',
  slot: 'relative',
  separated: 'mt-1.5 border-t border-border pt-1.5',
  row: 'relative flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-[10px] px-2.5 text-left text-sm outline-none aria-disabled:cursor-default aria-disabled:opacity-45 pointer-coarse:min-h-11',
  danger: 'text-destructive',
  icon: 'flex size-4 shrink-0 items-center justify-center *:size-full',
  label: 'min-w-0 flex-1 truncate',
  shortcut: 'text-xs text-muted-foreground tabular-nums',
  more: 'size-4 text-muted-foreground',
} as const;
