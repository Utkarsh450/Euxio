export const burnNoteStyles = {
  root: 'relative w-104 max-w-full text-sm text-foreground',
  paper:
    'relative flex min-h-15 items-center gap-3.5 rounded-[20px] bg-[#1b1c22] py-2.5 pr-5 pl-2.5 font-medium text-white shadow-[inset_0_0.5px_0.5px_rgb(255_255_255/0.22)] dark:bg-[#2b2d36]',
  undo: 'inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-white/12 px-3.5 font-semibold outline-none transition duration-150 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white active:scale-96 *:[svg]:size-4',
  saved: 'bg-transparent text-[#7be0a3]',
  words: 'min-w-0 truncate',
  left: 'inline-flex shrink-0 text-white/65 tabular-nums',
  fire: 'pointer-events-none absolute inset-0 z-10',
  gone: 'invisible',
} as const;
