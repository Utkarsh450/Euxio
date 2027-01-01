export const cardStackStyles = {
  root: 'relative aspect-[7/8] w-80 max-w-full select-none',
  card: 'absolute bottom-[4%] left-0 aspect-[39/50] w-[66%] origin-bottom-left',
  button:
    'relative block size-full cursor-grab touch-pan-y overflow-hidden rounded-[1.75rem] border-[5px] border-card bg-card text-card-foreground shadow-lg ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring active:cursor-grabbing',
  content:
    'pointer-events-none block size-full overflow-hidden rounded-[1.4rem] [&>img]:size-full [&>img]:object-cover [&>img]:transition-[scale] [&>img]:duration-500 motion-safe:in-[button:hover]:[&>img]:scale-105',
  label:
    'pointer-events-none absolute bottom-3.5 left-3.5 rounded-full bg-card px-4 py-2 text-sm font-medium transition-opacity duration-200',
} as const;
