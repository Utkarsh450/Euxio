export const cookieNoticeStyles = {
  root: 'fixed inset-x-4 bottom-4 z-40 rounded-card border border-border bg-card p-5 text-card-foreground shadow-2xl outline-none! transition-[opacity,translate,display] transition-discrete duration-[280ms] ease-out-soft sm:right-auto sm:w-[400px] [&[hidden]]:pointer-events-none [&[hidden]]:opacity-0 motion-safe:[&[hidden]]:translate-y-4 starting:opacity-0 motion-safe:starting:translate-y-4',
  title: 'font-semibold',
  text: 'mt-1.5 text-small text-pretty text-muted-foreground',
  link: 'text-foreground underline underline-offset-3',
  actions: 'mt-4 grid grid-cols-2 gap-2.5',
  decline:
    'hover-lift min-h-11 cursor-pointer rounded-full bg-secondary px-4 text-small font-medium',
  accept:
    'hover-lift min-h-11 cursor-pointer rounded-full bg-foreground px-4 text-small font-medium text-background',
} as const;
