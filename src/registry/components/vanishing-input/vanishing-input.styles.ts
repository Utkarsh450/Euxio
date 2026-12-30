export const vanishingInputStyles = {
  root: 'w-full max-w-sm',
  field:
    'relative flex h-13 items-center rounded-full border border-input bg-background pr-1.5 transition-shadow focus-within:ring-3 focus-within:ring-ring',
  input:
    'h-full min-w-0 flex-1 rounded-full bg-transparent pr-2 pl-5 text-base text-foreground outline-none',
  /* Exactly over the input: the same place and size, so the dust starts on the letters. */
  canvas: 'pointer-events-none absolute inset-y-0 left-0 h-full',
  hint: 'pointer-events-none absolute inset-y-0 right-14 left-5 flex items-center overflow-hidden text-muted-foreground',
  hintText: 'truncate',
  send: 'inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition outline-none enabled:shadow-[0_0_18px_-1px_color-mix(in_oklab,var(--primary)_70%,transparent)] focus-visible:ring-3 focus-visible:ring-ring active:scale-95 disabled:cursor-default disabled:bg-secondary disabled:text-muted-foreground',
  message: 'mt-2 block min-h-5 px-5 text-sm',
  error: 'text-destructive',
} as const;
