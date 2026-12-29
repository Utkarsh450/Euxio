export const libraryStyles = {
  root: 'mx-auto max-w-[1280px] scroll-mt-16 px-gutter pt-band',
  header: 'text-center',
  label: 'text-small font-medium',
  title: 'mt-3 text-title font-semibold',
  lead: 'mt-4 text-body text-pretty text-muted-foreground',
  grid: 'mt-10 grid gap-4 md:grid-cols-12 lg:gap-5 lg:mt-14',
  narrow: 'md:col-span-5',
  wide: 'md:col-span-7',
  third: 'md:col-span-4',
  /* Shadows are layered: a tight one for the edge and a wide soft one for the lift. */
  card: 'relative flex min-w-0 flex-col rounded-[28px] bg-[light-dark(#f4f4f5,#161617)] text-center dark:inset-ring dark:inset-ring-white/6',
  figure: 'relative h-72 shrink-0 overflow-hidden rounded-t-[28px] lg:h-[26rem]',
  figureSmall: 'relative h-64 lg:h-69 shrink-0 overflow-hidden rounded-t-[28px]',
  caption: 'px-6 pt-4 pb-9 lg:pt-6 lg:pb-11',
  cardTitle:
    'text-[1.25rem] lg:text-[1.5rem] leading-snug font-semibold tracking-[-0.02em] text-balance',
  cardText:
    'mx-auto mt-2 max-w-80 text-small leading-[1.55] lg:max-w-96 lg:text-body lg:leading-normal text-pretty text-muted-foreground',

  preview:
    'aspect-4/3 overflow-hidden rounded-xl bg-card shadow-[0_1px_2px_rgb(0_0_0/0.12),0_8px_18px_-8px_rgb(0_0_0/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.07),0_10px_22px_-8px_rgb(0_0_0/0.8)]',
  picture: 'size-full object-cover',

  /* The gray wall fades out all around. The count takes the empty place in its middle. */
  wallFade:
    'absolute inset-0 mask-[radial-gradient(ellipse_52%_54%_at_50%_51%,black_30%,transparent_100%)]',
  wall: 'absolute top-[51%] left-1/2 grid w-[600px] -translate-1/2 grid-cols-3 gap-3 lg:w-[820px] lg:gap-4 opacity-45 grayscale transition-[scale,opacity] duration-700 ease-out-soft group-hover:opacity-70 motion-safe:group-hover:scale-103 *:aspect-3/2 dark:opacity-60 dark:group-hover:opacity-85',
  count:
    'absolute top-[51%] left-1/2 flex aspect-3/2 w-48 lg:w-[262px] -translate-1/2 items-center justify-center rounded-2xl bg-[radial-gradient(120%_120%_at_50%_45%,#161616_45%,#303033)] text-[3.5rem] leading-none lg:text-[4.75rem] font-semibold tracking-[-0.04em] text-white tabular-nums shadow-[0_2px_4px_rgb(0_0_0/0.2),0_18px_36px_-10px_rgb(0_0_0/0.45)] dark:bg-[radial-gradient(120%_120%_at_50%_45%,#ffffff_45%,#cfcfd6)] dark:text-[#1d1d1f] dark:shadow-[0_2px_4px_rgb(0_0_0/0.4),0_22px_44px_-10px_rgb(0_0_0/0.9)]',

  film: 'absolute inset-x-4.5 top-4.5 bottom-0 overflow-hidden rounded-[20px] bg-black dark:ring-1 dark:ring-white/8',
  filmPicture:
    'size-full object-cover transition-transform duration-1000 ease-out-soft motion-safe:group-hover:scale-104',
  /* Looks 36 pixels high, but takes clicks on 44. */
  pick: 'absolute top-3 left-3 inline-flex min-h-9 items-center gap-1.5 rounded-full bg-white/85 px-3.5 text-small text-[#1d1d1f] shadow-[inset_0_1px_0_rgb(255_255_255/0.7),0_4px_14px_rgb(0_0_0/0.35)] backdrop-blur-md backdrop-saturate-150 transition-colors duration-200 after:absolute after:-inset-1 hover:bg-white',

  tiles: 'absolute inset-x-5 top-0 grid grid-cols-3 gap-2.5',
  tilesOuter:
    '-mt-[23%] space-y-2.5 transition-transform duration-700 ease-out-soft motion-safe:group-hover:translate-y-3',
  tilesMiddle:
    '-mt-[66%] space-y-2.5 transition-transform duration-700 ease-out-soft motion-safe:group-hover:translate-y-8',

  fan: 'absolute inset-0 flex items-center justify-center pt-4',
  fanShadow:
    'absolute top-[66%] h-9 w-44 rounded-[50%] bg-black/45 blur-xl transition-transform duration-500 motion-safe:group-hover:scale-x-125 dark:bg-black',
  photo:
    'absolute size-38 lg:size-46 rounded-[22px] border-3 border-white object-cover shadow-[0_1px_2px_rgb(0_0_0/0.15),0_10px_24px_-8px_rgb(0_0_0/0.35)] transition-transform duration-500 ease-spring motion-reduce:transition-none dark:border-[#f0f0f3]',
  photos: [
    '-translate-x-9 translate-y-2 -rotate-12 motion-safe:group-hover:-translate-x-18 motion-safe:group-hover:-rotate-16',
    'translate-x-9 translate-y-2 rotate-12 motion-safe:group-hover:translate-x-18 motion-safe:group-hover:rotate-16',
    '-rotate-2 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:rotate-0',
  ],

  plans:
    'absolute top-[5.75rem] lg:top-25 left-1/2 inline-flex min-h-14 -translate-x-1/2 items-center gap-2 rounded-full border-5 border-[light-dark(#f4f4f5,#161617)] bg-[linear-gradient(#2a2a2c,#161616)] px-6 text-[0.9375rem] font-semibold whitespace-nowrap text-white shadow-[0_16px_32px_-10px_rgb(0_0_0/0.45)] transition-transform duration-300 ease-spring motion-safe:hover:scale-104 motion-safe:active:scale-97 dark:bg-[linear-gradient(#ffffff,#dcdce1)] dark:text-[#1d1d1f] dark:shadow-[0_16px_36px_-8px_rgb(0_0_0/0.95)]',
} as const;
