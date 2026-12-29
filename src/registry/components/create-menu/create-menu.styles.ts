export const createMenuStyles = {
  root: 'relative w-fit',
  trigger:
    'relative flex h-11 cursor-pointer items-center gap-2 rounded-[22px] bg-secondary px-5 text-sm font-medium text-secondary-foreground outline-none transition-transform focus-visible:ring-3 focus-visible:ring-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-50',
  plus: 'size-4.5',
  shadow: 'absolute top-0 z-20 w-56 drop-shadow-lg',
  start: 'left-0',
  center: 'left-1/2 -translate-x-1/2',
  end: 'right-0',
  menu: 'relative rounded-[22px] bg-secondary p-1.5 text-secondary-foreground',
  ghost:
    'pointer-events-none absolute top-0 flex h-11 items-center gap-2 px-5 text-sm font-medium whitespace-nowrap',
  item: 'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-2xl px-3.5 text-left text-sm font-medium outline-none transition-colors hover:bg-foreground/10 focus:bg-foreground/10 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
  icon: 'flex size-4.5 shrink-0 items-center justify-center text-muted-foreground *:size-full',
} as const;
