export const agentsStyles = {
  /* Everything circles one point, and fades out below it. */
  sky: 'absolute inset-0 mask-b-from-60% mask-b-to-88%',
  ring: 'absolute top-[72%] left-1/2 -translate-1/2 max-sm:scale-75 rounded-full border border-border/70 bg-linear-to-b from-foreground/5 to-transparent to-50%',
  spin: 'absolute inset-0 orbit',
  planet: 'absolute top-0 left-1/2 size-12 -translate-1/2',
  planetFace:
    'flex size-full items-center justify-center rounded-full border border-border/70 bg-card shadow-lg shadow-black/10',
  sun: 'absolute top-[72%] left-1/2 flex size-18 -translate-1/2 items-center justify-center rounded-full bg-linear-to-b from-[#6a92e6] to-[#3a62b8] text-white shadow-[inset_0_1px_1px_rgb(255_255_255/0.45),0_10px_36px_rgb(0_113_227/0.45)]',
  sunIcon: 'size-8 stroke-[2.6]',
  corner:
    'absolute top-1.5 right-1.5 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground',
} as const;
