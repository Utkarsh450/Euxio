export const jellyTextStyles = {
  root: 'inline-block cursor-grab select-none active:cursor-grabbing',
  word: 'inline-block whitespace-nowrap',
  /* It keeps its place while the letter in it changes shape, so the pointer never loses it. */
  cell: 'inline-block touch-none',
  letter: 'pointer-events-none inline-block origin-[50%_82%]',
  /* Room around the letter, because a background ends at the box. */
  colored: '-mx-[0.08em] -my-[0.12em] bg-clip-text px-[0.08em] py-[0.12em] text-transparent',
} as const;
