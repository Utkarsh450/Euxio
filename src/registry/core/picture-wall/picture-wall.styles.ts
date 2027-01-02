export const pictureWallStyles = {
  root: 'w-full max-w-2xl text-sm text-foreground',
  wall: 'relative block aspect-8/5 w-full cursor-pointer rounded-2xl outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring',
  foot: 'relative z-10 mt-4 flex items-center justify-between gap-4',
  title: 'grid min-w-0 flex-1 text-base font-semibold *:col-start-1 *:row-start-1 *:truncate',
  count: 'text-muted-foreground tabular-nums',
  button:
    'flex size-10 cursor-pointer items-center justify-center rounded-full bg-foreground/7 outline-none transition duration-150 hover:bg-foreground/12 focus-visible:outline-2 focus-visible:outline-ring active:scale-94 *:[svg]:size-4.5',
} as const;
