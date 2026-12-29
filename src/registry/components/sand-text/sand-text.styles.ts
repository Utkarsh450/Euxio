export const sandTextStyles = {
  root: 'relative inline-block whitespace-nowrap select-none',
  /* Screen readers and search engines still read it, and it gives the line its size. */
  hidden: 'opacity-0',
  /* Room around the words, so flying grains are not cut off. */
  canvas:
    'pointer-events-none absolute -inset-[0.6em] size-[calc(100%+1.2em)] max-w-none transition-[color] duration-75',
} as const;
