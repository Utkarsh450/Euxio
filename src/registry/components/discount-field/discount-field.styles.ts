export const discountFieldStyles = {
  root: 'w-full',
  field:
    'flex h-12 items-center rounded-xl bg-card pr-1.5 text-card-foreground ring-1 ring-input transition-shadow ring-inset has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring',
  invalid: 'ring-destructive',
  input:
    'h-full min-w-0 grow bg-transparent pl-3.5 text-sm uppercase outline-none! placeholder:normal-case placeholder:text-muted-foreground',
  apply:
    'inline-flex h-9 min-w-16 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-secondary px-3 text-sm font-medium text-secondary-foreground outline-none transition active:scale-95 focus-visible:ring-3 focus-visible:ring-ring',
  applied:
    'flex h-12 items-center gap-2 rounded-xl bg-secondary pr-1.5 pl-3.5 text-sm text-secondary-foreground',
  code: 'min-w-0 truncate font-semibold',
  label: 'mr-auto shrink-0',
  remove:
    'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-lg outline-none transition hover:bg-foreground/10 focus-visible:ring-3 focus-visible:ring-ring',
  check: 'size-4.5 shrink-0 text-success',
  icon: 'size-4',
  spinner: 'size-4 animate-spin motion-reduce:animate-none',
  message: 'mt-1.5 min-h-5 text-sm text-destructive',
} as const;
