export const homeHeroStyles = {
  root: 'relative isolate px-gutter pt-24 pb-24 text-center sm:pt-36 sm:pb-32',
  background: 'pointer-events-none absolute inset-0 -z-10 mask-b-from-80%',
  light: 'season-light absolute inset-0',
  backgroundToggle:
    'absolute right-3 bottom-3 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground',
  title: 'mx-auto max-w-[640px] text-title font-medium text-balance',
  lead: 'mx-auto mt-5 max-w-[520px] text-body text-pretty text-muted-foreground',
  strong: 'font-normal text-foreground',
  agents: 'mt-8 flex justify-center gap-2.5',
  agent:
    'hover-pop flex size-9 items-center justify-center rounded-[10px] border border-border bg-card',
  agentIcon: 'size-5',
  actions: 'mt-9 flex flex-wrap items-center justify-center gap-3',
  action:
    'chrome-pill group/action inline-flex min-h-13 items-center gap-2 rounded-full px-7 font-medium shadow-[0_6px_32px_color-mix(in_srgb,var(--season-shine-1)_28%,transparent)] hover:shadow-[0_8px_48px_color-mix(in_srgb,var(--season-shine-1)_42%,transparent)]',
  actionArrow:
    'size-4.5 transition-transform duration-200 motion-safe:group-hover/action:translate-x-1',
  githubButton:
    'hover-lift inline-flex min-h-13 cursor-pointer items-center gap-2.5 rounded-full bg-muted px-7 font-medium hover:bg-secondary',
} as const;
