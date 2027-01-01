export const slideToConfirmStyles = {
  root: 'relative w-72 max-w-full',
  track:
    'relative h-14 rounded-full bg-secondary p-1 text-secondary-foreground has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring',
  disabled: 'opacity-50',
  inner: 'relative size-full',
  label: 'absolute inset-0 flex items-center justify-center pl-12 text-sm font-medium',
  fill: 'absolute inset-y-0 left-0 flex touch-pan-y items-center justify-end overflow-hidden rounded-full bg-foreground text-background transition-colors duration-300 select-none',
  grab: 'cursor-grab active:cursor-grabbing',
  success: 'bg-success',
  handle: 'flex size-12 shrink-0 items-center justify-center',
  result:
    'absolute inset-0 flex items-center justify-center gap-2 text-sm font-medium whitespace-nowrap',
  icon: 'size-5',
  spinner: 'size-5 animate-spin motion-reduce:animate-none',
  error: 'absolute inset-x-0 top-full mt-3 text-center text-sm text-balance text-destructive',
} as const;
