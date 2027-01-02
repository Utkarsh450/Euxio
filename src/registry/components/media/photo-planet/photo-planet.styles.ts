export const photoPlanetStyles = {
  root: 'relative size-full min-h-80 overflow-hidden text-sm text-foreground select-none',
  stage: 'absolute inset-0 touch-pan-y',
  bar: 'pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 p-4 *:pointer-events-auto',
  title:
    'max-w-60 truncate rounded-full bg-background/80 px-4 py-2.5 font-medium shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_16px_-10px_rgb(0_0_0/0.4)] backdrop-blur-md dark:bg-[#1c1c1f]/85 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]',
  button:
    'flex size-10 cursor-pointer items-center justify-center rounded-full bg-background/80 shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_8px_16px_-10px_rgb(0_0_0/0.4)] outline-none backdrop-blur-md transition duration-150 focus-visible:outline-2 focus-visible:outline-ring active:scale-94 dark:bg-[#1c1c1f]/85 dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)] *:[svg]:size-4.5',
} as const;
