export const splitBillStyles = {
  root: 'relative w-80 max-w-full text-sm',
  machine:
    'relative z-10 rounded-[26px] bg-[linear-gradient(180deg,#3a3a3d,#1c1c1e_22%,#151516)] px-5 pt-4 pb-6 text-white shadow-[0_22px_34px_-18px_rgb(0_0_0/0.6),0_2px_4px_rgb(0_0_0/0.25),inset_0_1px_0.5px_rgb(255_255_255/0.28),inset_0_-1px_1px_rgb(0_0_0/0.6)]',
  top: 'flex items-baseline justify-between gap-3',
  place: 'truncate font-medium',
  note: 'shrink-0 text-xs text-white/65',
  amountRow: 'mt-3 flex h-10 items-center justify-between gap-3',
  amount: 'text-4xl font-semibold tracking-tight',
  light:
    'size-2 shrink-0 rounded-full bg-white/20 transition-[background-color,box-shadow] duration-300',
  works: 'bg-[#ffb02e] shadow-[0_0_10px_2px_rgb(255_176_46/0.7)]',
  ready: 'bg-[#3ddc84] shadow-[0_0_8px_1px_rgb(61_220_132/0.55)]',
  button:
    'h-10 shrink-0 cursor-pointer rounded-full bg-white px-4.5 text-sm font-medium text-black outline-none transition duration-150 hover:bg-white/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-96 aria-disabled:cursor-default aria-disabled:opacity-50',
  quiet: 'bg-white/14 text-white hover:bg-white/22',
  people: 'mt-3 flex flex-wrap gap-1.5',
  person:
    'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-3 text-xs font-medium text-white outline-none transition duration-200 hover:bg-white/18 focus-visible:outline-2 focus-visible:outline-white active:scale-96 aria-disabled:cursor-default aria-disabled:bg-transparent aria-disabled:text-white/70 aria-disabled:active:scale-100 *:[svg]:size-3.5 *:[svg]:text-[#3ddc84]',
  slot: 'absolute inset-x-7 bottom-2 h-1.5 rounded-full bg-black shadow-[inset_0_2px_2px_rgb(0_0_0),0_1px_0_rgb(255_255_255/0.16)]',
  paper:
    'relative -mt-3 cursor-grab touch-none text-foreground outline-none select-none data-held:cursor-grabbing',
} as const;
