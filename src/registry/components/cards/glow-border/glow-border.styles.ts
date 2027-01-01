export const glowBorderStyles = {
  root: 'relative rounded-2xl border border-border bg-card text-card-foreground',
  /* Two masks cut out the middle, so only a ring of the light is left. */
  light:
    'pointer-events-none absolute -inset-px rounded-[inherit] p-[2px] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)]',
} as const;
