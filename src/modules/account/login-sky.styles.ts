export const loginSkyStyles = {
  sky: 'pointer-events-none relative flex h-43 items-end justify-center',
  /* It fades into the card, whatever its color. */
  light:
    'absolute inset-0 bg-[linear-gradient(180deg,#e79a3c,#f3bf78_45%,#fbe6c8_75%,transparent)] mask-b-from-60% dark:bg-[linear-gradient(180deg,#c9741d,#8a4a12_45%,#3a1f0a_78%,transparent)]',
  rays: 'absolute inset-0 bg-[linear-gradient(118deg,transparent_12%,rgb(255_255_255/0.32)_20%,transparent_31%,transparent_40%,rgb(255_255_255/0.22)_50%,transparent_62%)] mask-b-from-20% dark:opacity-45',
  spark: 'absolute rounded-full bg-white/85 dark:bg-white/60',
  tile: 'relative flex size-21 items-center justify-center rounded-[22px] bg-[linear-gradient(160deg,#ffc04d,#f28a1e_48%,#d9570f)] shadow-[inset_0_1.5px_1px_rgb(255_255_255/0.65),inset_0_-3px_6px_rgb(140_45_0/0.4),0_10px_22px_-8px_rgb(170_80_10/0.55)] transition-[scale,opacity] delay-75 duration-400 ease-out-soft motion-reduce:transition-none starting:scale-80 starting:opacity-0',
  icon: 'size-10 fill-white text-white drop-shadow-[0_2px_3px_rgb(140_50_0/0.35)]',
} as const;
