export const cardFanStyles = {
  root: '@container relative isolate flex min-h-72 w-full flex-col items-center overflow-hidden select-none',
  stage:
    'relative flex w-full grow cursor-grab touch-pan-y items-center justify-center outline-none perspective-[1400px] active:cursor-grabbing [&:focus-visible_[aria-current]]:outline-3 [&:focus-visible_[aria-current]]:outline-offset-3 [&:focus-visible_[aria-current]]:outline-ring',
  card: 'absolute aspect-[3/4] w-[clamp(6.5rem,25cqw,14rem)] cursor-[inherit] overflow-hidden rounded-[8%/6%] bg-muted p-0 shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)] outline-none will-change-transform',
  picture: 'pointer-events-none size-full object-cover',
  dim: 'pointer-events-none absolute inset-0 bg-black opacity-(--dim) shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]',
  name: 'pointer-events-none pt-6 pb-1 text-center text-2xl font-semibold tracking-[-0.03em] text-balance @2xl:pt-9 @2xl:text-4xl',
} as const;
