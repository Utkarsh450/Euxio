/*
 * Both layouts are in the styles and the width of the grid picks one, so the first picture is right
 * without measuring. Tiles really change their size, so pictures are cropped anew, never stretched.
 */
export const bentoGridStyles = {
  frame: '@container w-full',
  root: 'relative h-[calc(var(--narrow-rows)*8.5rem)] w-full [--gap:0.625rem] @xl:h-[calc(var(--wide-rows)*10rem)]',
  tile: 'absolute top-[calc((100%+var(--gap))*var(--y))] left-[calc((100%+var(--gap))*var(--x))] h-[calc((100%+var(--gap))*var(--h)-var(--gap))] w-[calc((100%+var(--gap))*var(--w)-var(--gap))] overflow-hidden rounded-3xl bg-secondary text-secondary-foreground transition-[top,left,width,height] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] [contain:strict] motion-reduce:transition-none',
  narrow: '[--h:var(--narrow-h)] [--w:var(--narrow-w)] [--x:var(--narrow-x)] [--y:var(--narrow-y)]',
  wide: '@xl:[--h:var(--wide-h)] @xl:[--w:var(--wide-w)] @xl:[--x:var(--wide-x)] @xl:[--y:var(--wide-y)]',
  art: 'absolute inset-0',
  button:
    'group/tile absolute inset-0 flex size-full cursor-pointer flex-col justify-end rounded-[inherit] p-4 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset aria-expanded:cursor-default @xl:p-5',
  title:
    'text-base leading-tight font-semibold tracking-[-0.015em] transition-[font-size] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-aria-expanded/tile:text-2xl motion-reduce:transition-none',
  /* A grid row can grow from nothing to its own height. */
  more: 'grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 group-aria-expanded/tile:grid-rows-[1fr] group-aria-expanded/tile:opacity-100 group-aria-expanded/tile:delay-150 motion-reduce:transition-none',
  text: 'block max-w-[36ch] overflow-hidden text-sm leading-snug text-pretty',
} as const;
