export const pricingCardsStyles = {
  root: '@container w-full',
  billing:
    'relative mx-auto grid w-max grid-cols-2 rounded-full bg-secondary p-1 text-sm font-medium text-secondary-foreground',
  thumb:
    'pointer-events-none absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-background shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] data-yearly:translate-x-full motion-reduce:transition-none rtl:right-1 rtl:left-auto rtl:data-yearly:-translate-x-full',
  option:
    'relative inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full px-4 has-focus-visible:outline-3 has-focus-visible:outline-ring',
  radio: 'absolute inset-0 m-0 size-full cursor-pointer appearance-none rounded-full outline-none',
  saving: 'text-success tabular-nums',
  plans: 'mt-5 grid gap-3 @2xl:grid-flow-col @2xl:auto-cols-fr @2xl:items-center',
  plan: 'flex flex-col rounded-3xl border border-border bg-card p-5 text-card-foreground @2xl:h-[calc(100%-1.5rem)]',
  featured: 'border-transparent bg-foreground text-background @2xl:h-full',
  name: 'text-base font-semibold',
  text: 'mt-0.5 text-sm text-pretty opacity-75',
  price: 'mt-4 flex items-baseline gap-1.5',
  amount: 'text-4xl leading-none font-semibold tracking-[-0.04em]',
  per: 'text-sm opacity-75',
  billed: 'mt-1.5 text-sm opacity-75',
  features: 'mt-3 mb-5 grid gap-2 text-sm',
  feature: 'flex gap-2.5',
  tick: 'mt-0.5 size-4 shrink-0 opacity-70',
  action:
    'mt-auto h-11 w-full cursor-pointer rounded-full bg-foreground px-4 text-sm font-medium text-background outline-none transition duration-150 hover:opacity-85 focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98] motion-reduce:active:scale-100',
  featuredAction: 'bg-background text-foreground focus-visible:ring-offset-foreground',
} as const;
