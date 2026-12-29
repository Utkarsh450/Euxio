export const starRatingStyles = {
  root: 'm-0 w-80 max-w-full min-w-0 border-0 p-0 disabled:opacity-50',
  label: 'mb-3 w-full p-0 text-center text-sm font-medium',
  bar: 'relative h-15 rounded-[18px] bg-muted has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ring',
  stars: 'absolute inset-0 flex items-center text-muted-foreground/45',
  /* Dark enough for white stars from end to end. */
  fill: 'absolute inset-0 bg-linear-to-r from-[#e8590c] via-[#e03157] to-[#a62bd8]',
  bright: 'text-white',
  slot: 'flex flex-1 justify-center',
  star: 'size-6.5',
  inputs: 'absolute inset-0 flex',
  input:
    'm-0 h-full min-w-0 flex-1 cursor-pointer touch-pan-y appearance-none opacity-0 disabled:cursor-not-allowed',
  word: 'relative mt-2.5 flex h-6 justify-center text-sm font-medium',
  placeholder: 'font-normal text-muted-foreground',
} as const;
