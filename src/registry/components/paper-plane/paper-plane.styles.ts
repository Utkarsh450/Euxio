export const paperPlaneStyles = {
  /* The size of the drawn sheet in paper-plane.folds.ts. */
  root: 'relative h-56 w-72',
  layer: 'absolute inset-0 transition-opacity duration-200',
  hidden: 'invisible opacity-0',
  plane: 'absolute inset-0 origin-center',
  paper: 'size-full overflow-visible drop-shadow-[0_8px_18px_rgb(0_0_0/0.16)]',
  /* Paper stays paper in dark mode, only a little softer. */
  sheet: 'fill-[#fffdf7] dark:fill-[#f3efe4]',
  flap: 'fill-[#ece6d8] stroke-[#d9d1be]',
  crease: 'stroke-[#d9d1be]',
  trail: 'pointer-events-none absolute inset-0 size-full overflow-visible stroke-muted-foreground',
  form: 'flex flex-col px-5 pt-4 pb-4 text-[#2b2a27]',
  label: 'text-sm font-semibold',
  field:
    'mt-1 min-h-0 w-full grow resize-none bg-[repeating-linear-gradient(transparent_0_27px,#dcd5c4_27px_28px)] bg-local text-base leading-7 outline-none placeholder:text-[#78725f] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2456d6]',
  foot: 'mt-3 flex min-h-11 items-center justify-between gap-3',
  error: 'text-sm text-[#b3261e]',
  send: 'ml-auto flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#2456d6] px-4.5 text-sm font-medium text-white outline-none transition hover:bg-[#1c48b8] focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#2456d6] active:scale-97',
  sendIcon: 'size-4',
  sent: 'flex flex-col items-center justify-center text-center duration-300',
  check: 'mb-3 flex size-11 items-center justify-center rounded-full bg-[#2456d6] text-white',
  sentTitle: 'font-semibold',
  sentText: 'mt-0.5 text-sm text-muted-foreground',
  again:
    'mt-3 h-11 cursor-pointer rounded-full px-4 text-sm font-medium outline-none transition-colors hover:bg-secondary focus-visible:outline-3 focus-visible:outline-ring',
} as const;
