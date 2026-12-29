export const securityCheckStyles = {
  root: 'w-88 max-w-full overflow-hidden rounded-[26px] bg-card text-card-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_20px_44px_-24px_rgb(0_0_0/0.35)] ring-1 ring-border [--shield:#4f46e5]',
  inside: 'p-5',
  head: 'flex min-h-7 items-center justify-between gap-3 text-sm font-medium',
  badge:
    'flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium whitespace-nowrap text-muted-foreground',
  dot: 'size-1.5 rounded-full transition-colors duration-300',
  shield: 'mx-auto mt-3 block h-24 overflow-visible',
  track: 'fill-none stroke-border',
  piece: 'fill-none stroke-(--shield)',
  check: 'fill-none stroke-white',
  title: 'mt-3 text-center text-lg leading-tight font-semibold tracking-tight',
  list: 'mt-4',
  row: 'overflow-hidden',
  issue: 'mb-2 flex min-h-15 items-center gap-3 rounded-2xl bg-muted py-2 pr-2.5 pl-4',
  label: 'block text-sm font-medium text-pretty',
  note: 'block text-xs text-pretty text-muted-foreground',
  solve:
    'relative ml-auto inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground px-3.5 text-sm font-medium text-background transition-[opacity,scale] duration-150 outline-none before:absolute before:-inset-1 hover:opacity-88 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted active:scale-97 aria-disabled:cursor-default aria-disabled:opacity-55',
  error: 'mb-2 px-1 text-sm text-destructive',
  toggle:
    'flex min-h-11 w-full cursor-pointer items-center gap-1.5 rounded-xl px-1 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  arrow:
    'size-4 transition-transform duration-200 motion-reduce:transition-none data-open:rotate-180',
  solved: 'flex min-h-9 items-center gap-2.5 px-1 text-sm text-muted-foreground',
  tick: 'size-4 shrink-0 text-(--shield) dark:brightness-150',
} as const;
