export const weightWaveStyles = {
  root: 'inline-block',
  word: 'inline-block whitespace-nowrap',
  /* A copy that never moves gives each letter its place, so the line keeps its width. */
  place: 'relative inline-block',
  room: '[font-weight:var(--weight-rest)] opacity-0',
  letter: 'absolute top-0 left-0 [font-weight:var(--weight-rest)] will-change-transform',
} as const;
