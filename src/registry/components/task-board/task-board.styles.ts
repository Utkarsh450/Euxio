export const taskBoardStyles = {
  root: 'relative grid w-full auto-cols-fr grid-flow-col gap-2 text-card-foreground',
  column: 'flex min-w-0 flex-col rounded-2xl bg-muted p-1.5 transition-shadow duration-200',
  columnOver: 'ring-1 ring-input',
  header: 'flex items-baseline justify-between gap-2 px-2 pt-1 pb-2',
  title: 'truncate text-sm font-medium',
  count: 'text-xs text-muted-foreground tabular-nums',
  list: 'relative flex min-h-20 grow flex-col gap-2',
  empty:
    'pointer-events-none absolute inset-0 flex items-center justify-center px-2 text-center text-xs text-muted-foreground',
  slot: 'relative',
  slotOpen: 'z-20',
  card: 'group/card relative flex min-h-14 cursor-grab items-start gap-1 rounded-xl bg-card py-2.5 pr-1 pl-3 ring-1 ring-border select-none [-webkit-touch-callout:none]',
  /* The empty place a dragged card leaves. It keeps the size of the card. */
  hole: 'bg-transparent ring-0 outline-1 outline-dashed -outline-offset-1 outline-input *:invisible',
  text: 'min-w-0 grow',
  name: 'text-sm leading-5 wrap-anywhere',
  detail: 'mt-1 text-xs text-muted-foreground',
  handle:
    '-my-1.5 inline-flex h-10 w-7 shrink-0 cursor-grab touch-none items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  handleIcon: 'size-4',
  copy: 'pointer-events-none absolute top-0 left-0 z-30',
  copyCard: 'cursor-grabbing shadow-xl',
  menu: 'absolute inset-x-0 top-full z-20 mt-1 origin-top rounded-xl border border-border bg-card p-1 shadow-lg',
  option:
    'flex min-h-10 w-full cursor-pointer items-center rounded-lg px-2.5 text-left text-sm outline-none transition-colors hover:bg-secondary focus:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset',
} as const;
