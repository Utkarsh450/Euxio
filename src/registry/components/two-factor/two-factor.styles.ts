export const twoFactorStyles = {
  root: 'w-83 max-w-full p-6 max-[359px]:p-4',
  title: 'flex justify-center text-center text-base leading-6 font-semibold tracking-[-0.01em]',
  text: 'mt-0.5 flex min-h-5 justify-center text-center text-sm leading-5 text-muted-foreground',
  wrong: 'text-destructive',
  /* The squares fly between fixed places, so on a narrow card all of it gets smaller together. */
  room: '@container mt-5',
  stage:
    'relative mx-auto w-70 @max-[279px]:[zoom:0.85] @max-[237px]:[zoom:0.72] @max-[201px]:[zoom:0.6]',
  /* White in dark mode too: many scanners can not read light squares on black. */
  tile: 'absolute rounded-[20px] bg-white transition-[opacity,height] duration-250 ease-out motion-reduce:transition-none',
  stones: 'pointer-events-none absolute inset-x-0 top-0 h-52',
  canvas: 'absolute inset-0 size-full transition-[color] duration-75',
  boxes: 'absolute inset-0 transition-opacity duration-200',
  input: 'absolute inset-0 z-1 size-full cursor-text opacity-0',
  digits: 'flex h-full gap-2',
  box: 'flex h-13 w-10 items-center justify-center overflow-hidden rounded-xl bg-foreground/7 text-xl font-semibold tabular-nums transition-colors duration-200',
  wrongBox: 'bg-destructive/12 text-destructive',
  frame:
    'pointer-events-none absolute top-0 left-0 flex items-center justify-center text-white shadow-[inset_0_0_0_2px_var(--frame)] transition-[background-color,box-shadow,opacity] duration-250',
  light: 'absolute inset-0 size-full overflow-visible',
  done: 'inline-flex items-center gap-2 text-[0.9375rem] font-semibold *:[svg]:size-5',
  key: 'mt-4 flex items-center justify-between gap-3 rounded-xl bg-foreground/5 py-1.5 pr-1.5 pl-3.5',
  keyText: 'min-w-0 truncate font-mono text-[0.8125rem]',
  buttons: 'mt-5 flex *:h-11 *:flex-1',
} as const;

/** The colors of the frame. Green is also the color of the bar it turns into. */
export const frameLooks = {
  scan: '[--frame:color-mix(in_srgb,var(--foreground)_10%,transparent)]',
  code: '[--frame:var(--foreground)]',
  wrong: '[--frame:var(--destructive)]',
  checking: '[--frame:color-mix(in_srgb,var(--foreground)_14%,transparent)]',
  on: 'bg-[#0f7a43] [--frame:transparent]',
} as const;
