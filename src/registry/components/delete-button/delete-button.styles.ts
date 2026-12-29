export const deleteButtonStyles = {
  root: 'relative w-fit',
  button:
    'group/delete relative flex h-13 min-w-13 cursor-pointer items-center justify-center rounded-full bg-linear-to-b from-[#e5334b] to-[#c01530] px-3.5 text-base font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_6px_16px_-4px_rgb(192_21_48/0.55)] outline-none transition-transform duration-150 select-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring active:scale-97 disabled:cursor-not-allowed disabled:opacity-60',
  icon: 'relative flex size-6 shrink-0 items-center justify-center',
  bin: 'size-6 overflow-visible',
  face: 'absolute inset-0 flex items-center justify-center',
  undoIcon: 'size-3.5',
  ring: 'absolute -inset-1 size-8 -rotate-90',
  ringTrack: 'stroke-white/30',
  ringLeft: 'stroke-white',
  /* Not clipped, because the letters fly out of it. */
  slot: 'flex shrink-0 whitespace-pre',
  words: 'flex pr-1.5 pl-2',
  letter: 'inline-block whitespace-pre',
  error:
    'absolute top-full left-1/2 mt-2 w-max max-w-64 -translate-x-1/2 text-center text-sm text-destructive',
} as const;
