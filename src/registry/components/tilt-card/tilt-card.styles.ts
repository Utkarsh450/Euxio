export const tiltCardStyles = {
  frame: 'perspective-distant',
  /* No `overflow-hidden` here: it would press all layers flat. */
  card: 'relative rounded-3xl border border-border bg-card text-card-foreground transform-3d',
  glare: 'pointer-events-none absolute inset-0 rounded-[inherit]',
  layer: 'transform-3d',
} as const;
