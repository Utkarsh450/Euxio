import type { PaletteName } from './install.types';

export const installStyles = {
  root: 'mx-auto grid max-w-[1280px] scroll-mt-16 items-center gap-12 px-gutter py-band lg:grid-cols-2 lg:gap-16',
  title: 'text-section font-medium',
  lead: 'mt-5 max-w-[480px] text-body text-pretty text-muted-foreground',
  foot: 'mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3',
  note: 'max-w-72 text-small text-pretty text-muted-foreground',
  link: 'group hover-lift inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-5 text-small font-medium',
  arrow:
    'size-4 shrink-0 transition-transform duration-200 ease-out-soft motion-safe:group-hover:translate-x-1',
  arrowUp:
    'size-4 shrink-0 transition-transform duration-200 ease-out-soft motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5',
  panel: '@container relative rounded-[22px] border border-border/60 bg-background p-1.5',
  /* The open one says its name. The others do too, once there is room. */
  tabs: 'flex w-fit max-w-full rounded-full bg-muted p-1',
  tab: 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-full px-3 text-small font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:text-foreground aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-sm @lg:min-h-9 @lg:px-4 dark:aria-selected:bg-secondary',
  tabName: 'in-aria-[selected=false]:sr-only @lg:in-aria-[selected=false]:not-sr-only',
  tabIcon: 'size-4 shrink-0',
  /* As high as the tallest tab, so nothing below moves when you switch. */
  body: 'mt-2 flex min-h-68 flex-col @lg:min-h-55',
  card: 'flex flex-1 flex-col overflow-hidden rounded-2xl border border-border/60 bg-muted',
  cardHead: 'flex items-center justify-between gap-3 border-b border-border/60 py-1.5 pr-1.5 pl-2',
  managers: 'flex min-w-0',
  manager:
    'relative inline-flex min-h-9 cursor-pointer items-center rounded-full px-2.5 font-mono text-[0.8125rem] text-muted-foreground transition-colors duration-150 hover:text-foreground has-checked:text-foreground has-checked:after:absolute has-checked:after:inset-x-2.5 has-checked:after:-bottom-[7px] has-checked:after:h-0.5 has-checked:after:rounded-full has-checked:after:bg-foreground has-focus-visible:outline-3 has-focus-visible:outline-ring',
  managerInput: 'absolute inset-0 m-0 size-full cursor-pointer opacity-0',
  command:
    'my-auto px-4 py-5 font-mono text-[0.8125rem] leading-relaxed whitespace-pre-wrap wrap-anywhere',
  runner: 'text-[light-dark(#8a2fbe,#d49bff)]',
  address: 'text-[light-dark(#0b6b2b,#6fdc8c)]',
  prompt: 'flex-1 px-4 pt-4 pb-3 text-[0.9375rem] leading-relaxed text-pretty wrap-anywhere',
  chip: 'rounded-md border border-border/60 bg-background box-decoration-clone px-1.5 py-0.5 font-mono text-[0.8125rem]',
  cardFoot: 'flex flex-wrap items-center gap-1.5 pr-1.5 pb-1.5 pl-4',
  agent: 'mr-auto inline-flex min-h-9 items-center gap-2 text-small text-muted-foreground',
  start:
    'flex items-center gap-3 border-t border-border/60 py-1 pr-1.5 pl-4 text-small text-muted-foreground',
  startCode: 'min-w-0 flex-1 truncate font-mono text-[0.8125rem] text-foreground',
  results: 'flex flex-wrap gap-x-6 gap-y-1.5 px-2 pt-3 text-small text-muted-foreground',
  result: 'flex items-center gap-2',
  check: 'size-3.5 shrink-0 text-success',
  copy: 'hover-lift inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-foreground px-4 text-small font-medium text-background @lg:min-h-9',
  copyQuiet:
    'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-secondary hover:text-foreground @lg:size-9',
  open: 'inline-flex min-h-11 items-center gap-1 rounded-full px-3 text-small font-medium transition-colors duration-150 hover:bg-secondary @lg:min-h-9',
  failed: 'basis-full px-2 py-1 text-small',
  copyInstall:
    'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition duration-200 hover:bg-foreground hover:text-background active:scale-95',
  copyFailed:
    'absolute inset-x-1 bottom-0 z-10 rounded-control border border-border bg-card p-3 text-small select-text wrap-anywhere',

  /* Preview: the four lights lie on top of each other, so one fades into the next. */
  preview: 'relative min-w-0 rounded-panel border border-border/60 bg-muted p-2',
  stage:
    'relative isolate flex h-80 items-center justify-center overflow-hidden rounded-[20px] bg-black sm:h-[440px]',
  /* As large as the component, so nothing moves when it arrives. */
  slider: 'min-h-14 w-72 max-w-full',
  light:
    'absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 data-shown:opacity-100 motion-reduce:transition-none',
  grain: 'film-grain pointer-events-none absolute inset-0 -z-10',
  code: 'm-6 max-w-full overflow-x-auto rounded-card bg-[#0a0a0a] p-5 text-left font-mono text-small text-[#f5f5f7]',
  bar: 'flex flex-wrap items-center gap-x-5 gap-y-2 px-3 pt-2 pb-1',
  name: 'group mr-auto inline-flex min-h-11 items-center gap-1.5 text-small font-medium hover:underline',
  swatches: 'flex',
  swatch: 'relative inline-flex size-9 cursor-pointer items-center justify-center',
  swatchInput: 'peer absolute inset-0 cursor-pointer opacity-0',
  swatchDot:
    'size-6 rounded-full ring-offset-3 ring-offset-muted transition-transform duration-200 ease-spring peer-checked:ring-2 peer-checked:ring-foreground peer-focus-visible:outline-3 peer-focus-visible:outline-offset-6 peer-focus-visible:outline-ring motion-safe:peer-hover:scale-125',
  codeToggle:
    'hover-lift inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control bg-raised px-4 text-small font-medium hover:bg-secondary',
} as const;

/** Our own blends: a dark base with two soft lights. */
export const paletteBackground: Record<PaletteName, string> = {
  ember:
    'radial-gradient(90% 110% at 95% 5%, #ffd3a1, #ff7a1a 38%, transparent 75%), radial-gradient(70% 90% at 45% 100%, #a32a08, transparent 75%), #1c0805',
  lagoon:
    'radial-gradient(90% 110% at 95% 5%, #c8fff0, #17b8a6 38%, transparent 75%), radial-gradient(70% 90% at 40% 100%, #0b4f8a, transparent 75%), #03161c',
  sunset:
    'radial-gradient(90% 110% at 95% 5%, #ffd08a, #f0405e 40%, transparent 78%), radial-gradient(70% 90% at 35% 100%, #6b1fa8, transparent 75%), #16061c',
  graphite:
    'radial-gradient(90% 110% at 95% 5%, #f5f5f7, #8e8e93 38%, transparent 75%), radial-gradient(70% 90% at 40% 100%, #48484a, transparent 75%), #0f0f10',
};
