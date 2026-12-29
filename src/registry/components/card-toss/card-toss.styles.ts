export const cardTossStyles = {
  root: '@container relative isolate flex min-h-72 w-full cursor-grab touch-pan-y items-center justify-center overflow-hidden outline-none select-none perspective-[1300px] focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-ring active:cursor-grabbing',
  piles:
    'pointer-events-none relative flex translate-y-[4.5rem] @2xl:translate-y-[6rem] items-center justify-center transform-3d',
  card: 'absolute aspect-[4/5] w-[clamp(5rem,19cqw,11.5rem)] rounded-[8%/6.4%] shadow-[0_10px_24px_-8px_rgb(0_0_0/0.45)] transform-3d will-change-transform',
  face: 'absolute inset-0 overflow-hidden rounded-[inherit] bg-muted backface-hidden shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]',
  back: 'absolute inset-0 rotate-y-180 rounded-[inherit] bg-[repeating-linear-gradient(45deg,var(--foreground)_0_1px,transparent_1px_9px)] bg-secondary backface-hidden',
  picture: 'size-full rounded-[inherit] object-cover',
  counts:
    'pointer-events-none absolute bottom-5 left-1/2 text-lg font-medium text-muted-foreground tabular-nums @2xl:bottom-8 @2xl:text-2xl',
  left: 'absolute bottom-0 -translate-x-[calc(50%+var(--away))]',
  right: 'absolute bottom-0 translate-x-[calc(var(--away)-50%)]',
} as const;
