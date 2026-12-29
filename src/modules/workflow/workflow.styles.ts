export const workflowStyles = {
  root: 'mx-auto max-w-[1280px] scroll-mt-16 overflow-x-clip px-gutter',
  grid: 'grid gap-4 md:grid-cols-2',
  card: 'relative flex min-w-0 flex-col rounded-[22px] border border-border/60 bg-muted text-foreground',
  figure: 'relative h-80 overflow-hidden rounded-t-[21px] lg:h-[22rem]',
  caption: 'relative px-7 pt-5 pb-7',
  cardTitle: 'font-medium',
  cardText: 'mt-1 text-small text-pretty text-muted-foreground',

  /* The wide card: words on the left, the agents on the right. */
  mcp: 'md:col-span-2 lg:min-h-[27rem] lg:flex-row',
  mcpText: 'flex flex-col items-start justify-center p-7 lg:w-1/2 lg:p-12',
  mcpTitle: 'text-callout font-medium tracking-tight text-balance',
  mcpLead: 'mt-3 max-w-md text-body text-pretty text-muted-foreground',
  badge: 'mt-7 rounded-full bg-link/8 px-3 py-1 text-caption font-medium text-link',
  abilities: 'mt-7 space-y-2.5 text-small',
  ability: 'flex items-center gap-2.5',
  abilityIcon: 'size-4 shrink-0 text-muted-foreground',
  mcpLink:
    'group hover-lift mt-7 inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-5 text-small font-medium',
  arrow:
    'size-4 shrink-0 transition-transform duration-200 ease-out-soft motion-safe:group-hover:translate-x-1',
  mcpFigure:
    'relative min-h-80 grow overflow-hidden max-lg:order-first max-lg:rounded-t-[21px] lg:w-1/2 lg:rounded-r-[21px]',
} as const;
