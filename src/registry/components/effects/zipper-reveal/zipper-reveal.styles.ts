export const zipperRevealStyles = {
  root: 'relative isolate overflow-hidden select-none',
  behind: 'size-full',
  canvas: 'z-10',
  slider:
    'group absolute top-0 left-1/2 z-20 -mt-6 flex h-20 w-12 cursor-grab touch-none flex-col items-center rounded-xl pt-2 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black/60',
  body: 'relative h-7 w-6 rounded-t-lg rounded-b-md bg-linear-to-b from-white/70 via-transparent to-black/35 bg-blend-soft-light shadow-[0_2px_6px_rgb(0_0_0/0.45),inset_0_1px_0_rgb(255_255_255/0.6)]',
  tab: '-mt-1.5 h-10 w-3.5 origin-top rounded-b-full rounded-t-sm bg-linear-to-r from-white/60 via-transparent to-black/30 shadow-[0_3px_7px_rgb(0_0_0/0.45)] transition-transform duration-200 group-hover:scale-y-105 group-active:scale-y-110 motion-reduce:transition-none',
} as const;
