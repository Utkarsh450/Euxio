export const marqueeStyles = {
  root: 'w-full overflow-clip [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]',
  row: 'flex w-max will-change-transform',
  /* The space after the last item belongs to the set, so every set is equally wide. */
  set: 'flex shrink-0 items-stretch gap-3 pr-3',
  still: 'overflow-x-auto outline-none focus-visible:ring-3 focus-visible:ring-ring',
} as const;
