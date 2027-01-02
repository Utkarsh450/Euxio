export const coinTossStyles = {
  root: 'relative flex h-108 w-96 max-w-full flex-col text-sm text-foreground select-none',
  people: 'flex justify-center gap-1 pt-3 @md:gap-2',
  person:
    'group relative flex w-full cursor-pointer flex-col items-center gap-2 rounded-3xl px-1 pt-1 pb-2 font-medium outline-none focus-visible:outline-3 focus-visible:outline-ring aria-disabled:cursor-default',
  /* The ones in the middle stand a little higher, like a group around a table. */
  face: 'relative block aspect-square w-full max-w-20 rounded-full bg-(--skin) bg-[radial-gradient(circle_at_34%_24%,rgb(255_255_255/0.72),transparent_42%),radial-gradient(circle_at_66%_86%,rgb(0_0_0/0.3),transparent_58%)] shadow-[0_10px_18px_-8px_color-mix(in_srgb,var(--skin)_70%,#000),inset_0_-3px_8px_rgb(0_0_0/0.14)] transition-[translate] duration-300 ease-spring group-hover:-translate-y-0.5',
  eyes: 'absolute inset-x-0 top-[28%] flex justify-center gap-[7%]',
  eye: 'relative block aspect-[12/14.5] w-[24%] overflow-hidden rounded-full bg-white shadow-[inset_0_1px_2px_rgb(0_0_0/0.25)] motion-safe:animate-[coin-blink_4.6s_infinite]',
  pupil:
    'absolute top-1/2 left-1/2 aspect-square w-[79%] -translate-1/2 rounded-full bg-[#17130f] bg-[radial-gradient(circle_at_34%_30%,#fff_16%,transparent_22%)] [transform:translate(calc(var(--look-x,0)*3.4px),calc(var(--look-y,0.6)*4px))]',
  mouth:
    'absolute top-[66%] left-1/2 aspect-[9/8] w-[22%] -translate-x-1/2 overflow-hidden rounded-[45%_45%_50%_50%] bg-[#4a1018] opacity-[calc(var(--open,0)*6)] [transform:scale(calc(0.6+var(--open,0)*0.9),calc(0.1+var(--open,0)*1.25))]',
  smile:
    'absolute top-[65%] left-1/2 h-[12%] w-[25%] -translate-x-1/2 rounded-b-full border-b-[2.5px] border-[#4a1018] opacity-[calc(1-var(--open,0)*5)]',
  tongue: 'absolute inset-x-0.5 bottom-0 h-1/2 rounded-full bg-[#f0666f]',
  chews: 'motion-safe:animate-[coin-chew_0.34s_ease-in-out_infinite]',
  happy:
    'absolute top-[62%] left-1/2 h-[15%] w-[30%] -translate-x-1/2 rounded-b-full border-b-[3px] border-[#4a1018]',
  cheek: 'absolute top-[58%] size-3.5 rounded-full bg-[#ff5a6a]/45 blur-[2px]',
  name: 'text-muted-foreground transition-colors group-hover:text-foreground',
  got: 'absolute -top-1 -right-1 z-20 rounded-full bg-[#12803f] px-2 py-0.5 text-xs font-semibold text-white tabular-nums shadow-md',
  grip: 'absolute bottom-12 left-1/2 z-20 size-34 -translate-x-1/2 cursor-grab touch-none rounded-full active:cursor-grabbing',
  words: 'absolute inset-x-0 bottom-2 grid text-center *:col-start-1 *:row-start-1',
  word: 'text-muted-foreground',
  error: 'text-destructive',
} as const;
