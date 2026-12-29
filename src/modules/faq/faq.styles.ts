export const faqStyles = {
  root: 'mx-auto max-w-[760px] scroll-mt-16 px-gutter pb-band',
  title: 'text-center text-section font-medium text-balance',
  /* A solid surface, so falling snow passes behind the text. */
  card: 'relative z-10 mt-10 rounded-[22px] border border-border/60 bg-muted px-5 sm:px-7 lg:mt-14',
  list: 'divide-y divide-border/70',
  trigger:
    'group flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 text-left text-body',
  caret:
    'size-3 shrink-0 text-muted-foreground transition duration-280 ease-out-soft group-hover:text-foreground group-aria-expanded:-scale-y-100 motion-reduce:transition-none',
  /* Height follows the text, and turns around halfway when you change your mind. */
  panel:
    'grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-280 ease-out-soft data-open:grid-rows-[1fr] data-open:opacity-100 motion-reduce:transition-none',
  clip: 'min-h-0 overflow-hidden',
  answer: 'max-w-[640px] pb-6 text-body text-pretty text-muted-foreground',
} as const;
