export const toastStyles = {
  root: 'relative w-84 max-w-full rounded-[20px] outline-none focus-visible:outline-3 focus-visible:outline-ring',
  list: 'relative isolate',
  item: 'absolute inset-x-0 bottom-0 origin-top touch-pan-y overflow-hidden rounded-[20px] border border-border bg-card text-card-foreground shadow-lg',
  hidden: 'pointer-events-none',
  body: 'flex items-center gap-3 p-3 pl-4 transition-opacity duration-200',
  tucked: 'opacity-0',
  text: 'min-w-0 grow text-sm',
  title: 'font-medium wrap-anywhere',
  description: 'text-muted-foreground wrap-anywhere',
  action:
    'min-h-9 shrink-0 cursor-pointer rounded-full bg-secondary px-3.5 text-sm font-medium text-secondary-foreground outline-none transition active:scale-95 focus-visible:ring-3 focus-visible:ring-ring',
  close:
    'inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none transition hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring',
  icon: 'size-5 shrink-0',
  closeIcon: 'size-4',
  tone: {
    info: 'text-muted-foreground',
    success: 'text-success',
    error: 'text-destructive',
    loading: 'animate-spin text-muted-foreground motion-reduce:animate-none',
  },
} as const;
