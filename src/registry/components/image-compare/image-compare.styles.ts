export const imageCompareStyles = {
  root: 'relative w-72 max-w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl bg-secondary select-none has-focus-visible:ring-3 has-focus-visible:ring-ring has-focus-visible:ring-offset-2 has-focus-visible:ring-offset-background',
  after: '*:block *:h-auto *:w-full',
  before: 'absolute inset-0 *:block *:size-full *:object-cover',
  divider:
    'pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_8px_rgb(0_0_0/35%)]',
  handle:
    'absolute top-1/2 left-1/2 flex size-11 -translate-1/2 items-center justify-center rounded-full bg-white text-black shadow-md',
  icon: 'size-5',
  label:
    'pointer-events-none absolute top-3 rounded-full bg-black/65 px-3 py-1.5 text-xs font-medium text-white',
} as const;
