export const navMenuStyles = {
  root: 'relative',
  trigger:
    'inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-small text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground',
  chevron: 'size-3.5 transition-transform duration-200 in-aria-expanded:rotate-180',
  /* The invisible strip above it keeps the menu open while the pointer crosses the gap. */
  panel:
    'absolute top-full left-0 mt-2 flex gap-2 rounded-[24px] border border-border bg-card p-2 text-card-foreground shadow-xl before:absolute before:inset-x-0 before:-top-2 before:h-2 [[hidden]]:hidden',
  list: 'w-70',
  tile: 'inline-flex size-9 shrink-0 items-center justify-center rounded-[11px] border border-border bg-raised text-muted-foreground transition-colors duration-150 group-hover:text-foreground',
  preview: 'w-60 overflow-hidden rounded-[16px] bg-muted',
  link: 'group flex items-center gap-3 rounded-[16px] px-3 py-1.5 transition-colors duration-150 hover:bg-foreground/6 focus-visible:bg-foreground/6 focus-visible:outline-offset-0!',
  label: 'flex items-center gap-1.5 text-[0.9375rem] leading-5 font-medium',
  badge:
    'rounded-md bg-[light-dark(#ece7ff,#2f2a42)] px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium text-[light-dark(#5b3fc4,#b3a1ff)]',
  description:
    'block text-[0.8125rem] leading-[1.125rem] text-muted-foreground transition-colors duration-150 group-hover:text-foreground',
} as const;
