export const letterPitStyles = {
  root: 'relative overflow-hidden select-none',
  /* Hidden until it has a place. The page keeps scrolling when a finger starts beside a letter. */
  tile: 'invisible absolute top-0 left-0 flex size-[1.7em] cursor-grab touch-none items-center justify-center rounded-full leading-none font-semibold will-change-transform active:cursor-grabbing',
} as const;
