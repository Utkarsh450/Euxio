const page =
  'absolute inset-y-0 left-1/2 w-1/2 overflow-hidden rounded-r-lg bg-[#f7f3e8] text-[#2b2620]';

export const passportCheckStyles = {
  root: 'w-88 max-w-full rounded-[26px] bg-card p-5 text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_20px_44px_-24px_rgb(0_0_0/0.35)] ring-1 ring-border [--cover:#7a1f33]',
  view: 'flex h-53 items-center justify-center perspective-[1100px]',
  /* Two pages wide. Closed, only the right half is there, so it moves to the middle. */
  book: 'relative h-48 w-70 transform-3d',
  page: `${page} shadow-[0_8px_20px_-10px_rgb(0_0_0/0.45)] ring-1 ring-black/15 ring-inset`,
  cover: 'absolute inset-y-0 left-1/2 w-1/2 origin-left transform-3d',
  front:
    'absolute inset-0 flex flex-col items-center justify-between rounded-r-lg bg-(--cover) px-3 py-5 text-[#f0d9a0] shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5),inset_3px_0_4px_rgb(0_0_0/0.25),inset_0_1px_0_rgb(255_255_255/0.2)] backface-hidden',
  inside:
    'absolute inset-0 rotate-y-180 rounded-l-lg bg-[#f3eedd] shadow-[inset_0_0_0_2px_var(--cover),inset_-14px_0_18px_-14px_rgb(0_0_0/0.35)] backface-hidden',
  country: 'text-center text-[0.625rem] font-semibold tracking-[0.24em] uppercase',
  emblem: 'size-15',
  data: 'flex h-full flex-col justify-between p-2.5',
  head: 'flex justify-between text-[0.4375rem] font-semibold tracking-wider text-[#7a1f33] uppercase',
  body: 'flex gap-2',
  photo: 'h-17 w-13 shrink-0 rounded-sm bg-[#d8e3ea] object-cover',
  fields: 'grid min-w-0 content-start gap-1',
  name: 'block text-[0.375rem] tracking-wider text-[#6d6455] uppercase',
  value: 'block truncate text-[0.5625rem] leading-tight font-semibold',
  machine: 'font-mono text-[0.4rem] leading-[1.5] whitespace-nowrap',
  beam: 'absolute inset-x-0 top-0 h-14 bg-[linear-gradient(transparent,rgb(120_190_255/0.28)_70%,rgb(90_170_255/0.75)_97%,transparent)]',
  seal: 'absolute -right-3 -bottom-2 flex size-11 items-center justify-center rounded-full bg-[radial-gradient(circle_at_32%_28%,#ffe9ab,#dcae4c_55%,#b07f22)] text-[#4a3208] shadow-[0_4px_10px_-3px_rgb(0_0_0/0.5),inset_0_1px_1px_rgb(255_255_255/0.7)]',
  title: 'text-lg leading-tight font-semibold tracking-tight',
  progress: 'mt-1 flex justify-between gap-3 text-sm text-muted-foreground tabular-nums',
  foot: 'mt-4',
  step: 'flex min-h-16 items-center gap-3 rounded-2xl bg-muted py-2 pr-2.5 pl-4',
  stepLabel: 'block truncate text-sm font-medium',
  stepNote: 'block truncate text-xs text-muted-foreground',
  start:
    'relative ml-auto inline-flex h-10 min-w-20 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground px-4 text-sm font-medium text-background transition-[opacity,scale] duration-150 outline-none before:absolute before:-inset-0.5 hover:opacity-88 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted active:scale-97 aria-disabled:cursor-default aria-disabled:opacity-60',
  go: 'flex h-16 w-full cursor-pointer items-center justify-center rounded-2xl bg-(--cover) px-4 font-medium text-white transition-[filter,scale] duration-150 outline-none hover:brightness-112 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-99',
  error: 'mt-2.5 text-sm text-destructive',
} as const;
