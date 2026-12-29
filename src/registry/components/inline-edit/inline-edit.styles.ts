export const inlineEditStyles = {
  root: 'w-72 max-w-full',
  label: 'mb-1 block px-3 text-sm text-muted-foreground',
  read: 'group flex min-h-11 w-full cursor-text items-center gap-2 rounded-xl px-3 text-left text-lg font-medium outline-none transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50',
  text: 'min-w-0 truncate',
  placeholder: 'text-muted-foreground',
  pencil:
    'size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100',
  saved: 'size-4.5 shrink-0 text-success',
  field:
    'flex min-h-11 items-center gap-1 rounded-xl bg-card pr-1 text-card-foreground ring-2 ring-ring',
  invalid: 'ring-destructive',
  input: 'min-w-0 grow bg-transparent py-2 pl-3 text-lg font-medium outline-none!',
  button:
    'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition hover:bg-secondary hover:text-foreground active:scale-95 focus-visible:ring-3 focus-visible:ring-ring',
  icon: 'size-4.5',
  spinner: 'size-4.5 animate-spin motion-reduce:animate-none',
  message: 'mt-2 min-h-5 px-3 text-sm text-destructive',
} as const;
