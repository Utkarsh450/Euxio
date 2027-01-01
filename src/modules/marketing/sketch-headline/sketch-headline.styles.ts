const mascot =
  'absolute opacity-0 drop-shadow-[0_8px_10px_rgb(0_0_0/0.3)] will-change-transform [&_svg]:size-full [&_svg]:overflow-visible';

export const sketchHeadlineStyles = {
  /* The arrow starts high above the title, so there is room at the top. */
  stage:
    'relative isolate -mx-gutter flex flex-col items-center px-gutter pt-40 pb-12 text-center lg:pt-48 lg:pb-20',
  drawing: 'pointer-events-none absolute inset-0 -z-10 size-full',
  title: 'text-title font-medium',
  text: 'mt-5 max-w-md text-body text-balance text-muted-foreground',
  mascots: 'pointer-events-none absolute inset-0',
  /* Each mascot hangs on the point where it draws: the tip of the crayon, or the foot of the eraser. */
  painter: `${mascot} -top-24 left-0 size-24 origin-bottom-left max-sm:-top-18 max-sm:size-18`,
  eraser: `${mascot} -top-20 -left-10 size-20 origin-bottom max-sm:-top-15 max-sm:-left-7.5 max-sm:size-15`,
} as const;
