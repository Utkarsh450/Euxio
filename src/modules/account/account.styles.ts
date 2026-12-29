export const accountStyles = {
  login:
    'chrome-pill ml-1 inline-flex min-h-11 cursor-pointer items-center rounded-full px-5 text-small font-medium',
  root: 'relative ml-1',
  trigger:
    'hover-pop flex size-11 cursor-pointer items-center justify-center rounded-full bg-muted aria-expanded:bg-secondary',
  waiting: 'ml-1 size-11 rounded-full bg-muted motion-safe:animate-pulse',
  face: 'flex size-9 items-center justify-center overflow-hidden rounded-full bg-[linear-gradient(135deg,#5b8cff,#7a4dff)] text-small font-semibold text-white',
  picture: 'size-full object-cover',
  panel:
    'absolute top-full right-0 z-50 mt-2 w-72 rounded-[24px] border border-border bg-card p-2 text-card-foreground shadow-xl',
  person: 'px-3 pt-2 pb-3',
  name: 'truncate font-semibold',
  email: 'truncate text-small text-muted-foreground',
  item: 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[16px] px-3 text-left text-small transition-colors duration-150 hover:bg-foreground/6 focus-visible:bg-foreground/6 disabled:cursor-default disabled:opacity-60',
  icon: 'size-4.5 text-muted-foreground',
  message:
    'fixed inset-x-0 top-20 z-60 mx-auto flex w-[min(calc(100%-32px),440px)] items-center gap-3 rounded-[20px] border border-border bg-card py-2 pr-2 pl-5 text-small text-card-foreground shadow-xl',
  close:
    'ml-auto flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground',
} as const;
