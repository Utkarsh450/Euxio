export const pixelSwapStyles = {
  root: 'relative isolate block cursor-pointer overflow-hidden rounded-2xl text-left text-foreground outline-offset-3 select-none focus-visible:outline-2 focus-visible:outline-ring',
  face: 'absolute inset-0 block',
  /* Hidden instead of removed, so pictures in it are ready. */
  away: 'invisible',
  canvas: 'pointer-events-none absolute inset-0 size-full [image-rendering:pixelated]',
} as const;
