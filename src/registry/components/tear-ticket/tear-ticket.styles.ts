export const tearTicketStyles = {
  root: 'flex w-75 max-w-full flex-col items-center gap-5',
  /* The holes cut a box shadow off, so the shadow follows the paper itself. */
  ticket:
    'relative w-full drop-shadow-[0_1px_1px_rgb(0_0_0/0.14)] drop-shadow-[0_10px_18px_rgb(0_0_0/0.12)]',
  body: 'relative overflow-hidden rounded-t-[18px]',
  stub: 'relative flex h-26 touch-none items-center justify-between gap-5 rounded-b-[18px] px-5 select-none',
  grab: 'cursor-grab',
  grabbing: 'cursor-grabbing',
  stubFacts: 'flex shrink-0 gap-5',
  stubValue: 'text-2xl leading-7 font-semibold tracking-[-0.02em] tabular-nums',
  bars: 'flex h-14 min-w-0 grow items-stretch justify-between',
  bar: 'bg-current',
  label: 'text-[0.6875rem] leading-4 opacity-75',
  value: 'text-sm leading-5 font-semibold tabular-nums',
  facts: 'flex justify-between gap-3',
  stamp:
    'pointer-events-none absolute right-4 bottom-13 rounded-lg border-[2.5px] border-current px-2.5 py-1 text-lg leading-6 font-bold tracking-[-0.01em]',
} as const;

/** The paper and the ink of each kind. They stay the same in dark mode, as paper does. */
export const papers = {
  flight: {
    body: 'bg-white text-[#14171f]',
    stub: 'bg-white text-[#14171f]',
    stamp: 'text-[#1846c9]',
  },
  train: {
    body: 'bg-[#f7edd3] text-[#173f30]',
    stub: 'bg-[#f7edd3] text-[#173f30]',
    stamp: 'text-[#b3261e]',
  },
  concert: {
    body: 'bg-[#141414] text-white',
    stub: 'bg-[#ffd338] text-[#141414]',
    stamp: 'text-[#ffd338]',
  },
  cinema: {
    body: 'bg-[#c01f2e] text-[#fff3dc]',
    stub: 'bg-[#c01f2e] text-[#fff3dc]',
    stamp: 'text-[#fff3dc]',
  },
} as const;

export const stamps = {
  flight: 'Boarded',
  train: 'Checked',
  concert: 'Come in',
  cinema: 'Seen in',
} as const;

export const flightStyles = {
  band: 'flex h-11 items-center justify-between bg-[#1846c9] px-5 text-sm font-medium text-white',
  main: 'px-5 pt-5 pb-6',
  route: 'grid grid-cols-[auto_1fr_auto] items-center gap-3',
  code: 'text-[2.625rem] leading-none font-semibold tracking-[-0.045em]',
  arc: 'w-full text-[#1846c9]',
  ends: 'mt-2 flex justify-between text-sm leading-5',
  time: 'font-semibold tabular-nums',
  city: 'text-[#565c69]',
  facts: 'mt-5 border-t border-[#e4e6eb] pt-4',
} as const;

export const trainStyles = {
  lines: 'absolute inset-0 size-full text-[#173f30]/14',
  main: 'relative px-5 pt-4.5 pb-6',
  head: 'flex justify-between text-sm font-medium',
  route: 'relative mt-5 grid gap-5 pl-6',
  track: 'absolute top-2.5 bottom-8.5 left-[5px] w-0.5 bg-current',
  stop: 'relative flex items-baseline justify-between gap-3',
  dot: 'absolute top-2 -left-6 size-3 rounded-full border-2 border-current bg-[#f7edd3]',
  end: 'bg-current',
  name: 'text-2xl leading-7 font-semibold tracking-[-0.025em]',
  detail: 'text-[0.8125rem] leading-5 opacity-80',
  time: 'text-lg leading-7 font-semibold tabular-nums',
  facts: 'mt-5 border-t border-current/25 pt-4',
} as const;

export const showStyles = {
  picture: 'h-42 w-full object-cover',
  concert: 'px-5 pt-4 pb-6',
  title: 'text-[1.875rem] leading-8.5 font-bold tracking-[-0.035em] text-balance',
  by: 'mt-1 text-sm leading-5 opacity-80',
  facts: 'mt-5',
  cinema: 'p-3 pb-5',
  frame: 'rounded-[10px] border-[1.5px] border-current/60 px-4 pt-4 pb-4 text-center',
  admit: 'flex items-center justify-center gap-2.5 text-sm font-medium',
  star: 'size-3 fill-current',
  film: 'mt-4 text-[2.25rem] leading-9.5 font-extrabold tracking-[-0.04em] text-balance',
  filmFacts: 'mt-5 border-t border-current/40 pt-3.5 text-left',
} as const;
