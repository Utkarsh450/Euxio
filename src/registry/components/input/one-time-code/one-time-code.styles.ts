export const oneTimeCodeStyles = {
  root: 'relative w-fit max-w-full',
  boxes: 'relative flex gap-2',
  input: 'absolute inset-0 z-10 size-full cursor-text opacity-0 disabled:cursor-not-allowed',
  box: 'flex h-14 w-11 items-center justify-center overflow-hidden rounded-xl bg-secondary text-xl font-semibold text-secondary-foreground tabular-nums ring-1 ring-transparent transition duration-200',
  active: 'ring-2 ring-ring',
  pending: 'motion-safe:animate-pulse',
  success: 'bg-success text-background',
  error: 'ring-destructive',
  disabled: 'opacity-50',
  caret: 'h-6 w-0.5 rounded-full bg-current motion-safe:animate-pulse',
  message:
    'absolute inset-x-0 top-full mt-3 flex items-center justify-center gap-1.5 text-center text-sm text-muted-foreground',
  errorText: 'text-destructive',
  successText: 'text-success',
  icon: 'size-4',
} as const;
