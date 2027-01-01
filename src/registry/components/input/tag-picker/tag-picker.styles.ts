export const tagPickerStyles = {
  root: 'relative w-full text-sm',
  field:
    'flex min-h-13 cursor-text flex-wrap items-center gap-1.5 rounded-2xl border border-input bg-card p-2 text-card-foreground transition-shadow has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/60',
  disabled: 'cursor-not-allowed opacity-50',
  tag: 'inline-flex h-8 items-center gap-1 rounded-full pr-1 pl-3 font-medium whitespace-nowrap',
  remove:
    'relative inline-flex size-6 cursor-pointer items-center justify-center rounded-full opacity-70 outline-none transition hover:bg-current/15 hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring',
  removeIcon: 'size-3.5',
  input:
    'h-8 min-w-24 grow bg-transparent px-2 outline-none! placeholder:text-muted-foreground disabled:cursor-not-allowed',
  popup:
    'absolute inset-x-0 top-full z-20 mt-2 max-h-56 origin-top overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-1.5 text-card-foreground shadow-xl',
  option:
    'flex h-10 cursor-pointer items-center gap-3 rounded-xl px-3 font-medium data-active:bg-secondary',
  dot: 'size-3 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]',
  name: 'min-w-0 grow truncate',
  check: 'size-4 shrink-0',
  empty: 'px-3 py-2.5 text-muted-foreground',
} as const;
