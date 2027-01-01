export const standingCardsStyles = {
  root: '@container relative isolate flex min-h-72 w-full cursor-grab touch-pan-y items-center justify-center overflow-hidden select-none active:cursor-grabbing',
  stage: 'flex size-full items-center justify-center perspective-[1500px]',
  /* The floor. All cards stand in its middle, one behind the other. */
  world:
    'relative aspect-[3/4] w-(--card) translate-y-[12%] [--card:clamp(3.75rem,16cqw,12rem)] transform-3d will-change-transform',
  slot: 'absolute inset-0 transform-3d',
  card: 'absolute inset-0 origin-bottom cursor-[inherit] overflow-hidden rounded-[7%/5.25%] bg-muted p-0 shadow-[0_0_0_1px_rgb(255_255_255/0.16)_inset] outline-none will-change-transform focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white',
  picture: 'pointer-events-none size-full object-cover',
  /* Light from above: a card that tips turns away from it. */
  shade:
    'pointer-events-none absolute inset-0 bg-[linear-gradient(rgb(255_255_255/0.16),transparent_30%,rgb(0_0_0/0.22))]',
  shadow:
    'pointer-events-none absolute inset-x-[2%] bottom-0 h-full origin-bottom rounded-[7%] bg-black/45 blur-md will-change-transform',
  name: 'pointer-events-none absolute bottom-5 left-1/2 max-w-[90%] -translate-x-1/2 truncate rounded-full bg-background/70 px-3.5 py-1.5 text-sm font-medium opacity-0 backdrop-blur-md transition-opacity duration-200 data-shown:opacity-100',
} as const;
