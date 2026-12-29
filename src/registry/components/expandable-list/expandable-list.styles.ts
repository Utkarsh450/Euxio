export const expandableListStyles = {
  root: 'w-full space-y-1',
  item: 'overflow-clip rounded-2xl transition-colors duration-200 data-open:bg-secondary',
  button:
    'group flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset',
  picture: 'shrink-0 overflow-hidden rounded-xl bg-muted',
  text: 'min-w-0 flex-1',
  title: 'block truncate font-medium',
  subtitle: 'block truncate text-sm text-muted-foreground',
  arrow:
    'mr-2 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-aria-expanded:rotate-180',
  details: 'px-3 pt-1 pb-4 text-sm text-muted-foreground',
} as const;
