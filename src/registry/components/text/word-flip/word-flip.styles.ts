export const wordFlipStyles = {
  /* The words above and below must not stick out of the box while they move. */
  root: 'relative inline-flex overflow-clip rounded-[0.35em] bg-secondary px-[0.3em] align-baseline text-secondary-foreground',
  window: 'relative inline-block whitespace-nowrap',
  /* Holds the height of the line and measures the width. */
  sizer: 'invisible inline-block',
  word: 'absolute inset-y-0 left-0 inline-block',
  letter: 'inline-block whitespace-pre',
} as const;
