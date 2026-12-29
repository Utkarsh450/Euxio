export const siteHeaderStyles = {
  root: 'glass sticky top-0 z-50',
  inner:
    'flex min-h-16 flex-wrap items-center gap-2 px-4 py-2 sm:px-6 lg:grid lg:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] lg:gap-4 2xl:gap-6',
  start: 'flex min-w-0 grow items-center gap-4',
  search: 'flex justify-center',
  end: 'flex items-center justify-end gap-2',
  brand:
    'group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full font-semibold whitespace-nowrap',
  brandName: 'sr-only md:not-sr-only',
  mark: 'size-7 shrink-0 transition-transform duration-300 ease-spring motion-safe:group-hover:-rotate-8 motion-safe:group-hover:scale-110',
  nav: 'hidden items-center xl:flex',
  link: 'inline-flex min-h-11 items-center rounded-full px-3 text-small text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground',
  status: 'hidden items-center gap-2 text-small whitespace-nowrap 2xl:inline-flex',
  statusDot: 'size-2 rounded-full bg-success ring-4 ring-success/20',
} as const;
