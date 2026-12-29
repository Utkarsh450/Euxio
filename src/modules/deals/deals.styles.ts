export const dealsStyles = {
  list: 'grid gap-4 max-[1399px]:grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))]',
  card: 'group flex flex-col rounded-[26px] bg-[light-dark(#f5f5f7,#121214)] p-1.5',
  picture: 'relative isolate h-44 overflow-hidden rounded-[20px]',
  image:
    'absolute inset-0 -z-10 size-full object-cover object-[50%_40%] transition-transform duration-700 ease-out-soft motion-safe:group-hover:scale-105',
  /* Keeps the white words readable on any picture. */
  shade: 'absolute inset-0 -z-10 bg-linear-to-t from-black/75 via-black/25 to-transparent',
  price:
    'absolute bottom-3 left-4 text-[2.75rem] leading-none font-semibold tracking-[-0.04em] text-white',
  priceNote: 'text-small font-medium tracking-normal',
  body: 'grow px-3.5 pt-4 pb-4',
  title: 'text-[1.0625rem] font-semibold tracking-tight',
  text: 'mt-1 text-small text-pretty text-muted-foreground',
  points: 'mt-3 space-y-1.5 text-small',
  point: 'flex items-center gap-2',
  check: 'size-4 shrink-0 text-[light-dark(#1d7a37,#5bd778)]',
  until: 'mt-3 text-small font-medium',
  action:
    'flex min-h-11 items-center justify-center gap-2 rounded-[20px] bg-foreground text-small font-medium text-background transition-opacity duration-150 hover:opacity-90',
  arrow:
    'size-4 transition-transform duration-300 ease-out-soft motion-safe:group-hover:translate-x-0.5',
} as const;
