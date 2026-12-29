export const commandMenuStyles = {
  root: 'flex w-full flex-col overflow-hidden rounded-3xl bg-card text-card-foreground shadow-2xl ring-1 ring-border',
  search: 'flex h-14 shrink-0 items-center gap-3 border-b border-border px-5',
  searchIcon: 'size-5 shrink-0 text-muted-foreground',
  input:
    'h-full min-w-0 grow bg-transparent text-base outline-none! placeholder:text-muted-foreground',
  list: 'relative min-h-0 grow scroll-py-2 overflow-y-auto overscroll-contain p-2',
  group: 'px-3 pt-3 pb-1.5 text-xs font-medium text-muted-foreground first:pt-1',
  /* One highlight for the whole list. It moves behind the options. */
  highlight: 'absolute inset-0 -z-1 rounded-2xl bg-secondary',
  option:
    'relative isolate flex h-12 cursor-pointer items-center gap-3 rounded-2xl px-2.5 text-sm font-medium',
  tile: 'flex size-8 shrink-0 items-center justify-center rounded-[0.625rem] text-white shadow-sm *:[svg]:size-4',
  label: 'min-w-0 grow truncate',
  keys: 'flex shrink-0 gap-1',
  key: 'flex h-6 min-w-6 items-center justify-center rounded-md border border-border bg-card px-1.5 font-sans text-xs text-muted-foreground',
  empty: 'px-3 py-10 text-center text-sm text-muted-foreground',
  dialog:
    'm-auto w-[min(40rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/40 backdrop:backdrop-blur-sm',
} as const;
