export const siteFooterStyles = {
  root: 'mx-auto max-w-[1280px] px-gutter pt-16 pb-24 lg:pt-28',
  inner: 'grid gap-12 lg:grid-cols-[1fr_auto] lg:gap-24',
  brand:
    '-mt-3 inline-flex min-h-11 items-center gap-2.5 text-body font-medium text-muted-foreground transition-colors duration-200 hover:text-foreground',
  mark: 'size-5 shrink-0',
  description: 'max-w-[300px] text-small text-pretty text-muted-foreground',
  socials: 'mt-2 -ml-3 flex',
  social:
    'inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-200 hover:text-foreground',
  nav: 'grid grid-cols-2 gap-x-12 gap-y-10 sm:grid-cols-3 lg:gap-x-16',
  heading: 'text-small font-medium text-muted-foreground',
  list: 'mt-2',
  link: 'inline-flex min-h-9 cursor-pointer items-center text-left text-small text-muted-foreground transition duration-200 ease-out-soft hover:text-foreground motion-safe:hover:translate-x-1',
  note: 'mt-12 text-small text-muted-foreground lg:mt-16',
} as const;
