const tool =
  'inline-flex size-9 cursor-pointer items-center justify-center rounded-[10px] text-muted-foreground outline-none transition-colors duration-150 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring pointer-coarse:size-11 *:[svg]:size-4';
/** A little over the goal and back, for what you touch. */
const spring = 'ease-[cubic-bezier(0.34,1.56,0.64,1)]';

export const nodeEditorStyles = {
  root: 'relative isolate h-full min-h-80 w-full overflow-hidden bg-background text-sm text-foreground outline-none',
  /* The dots belong to the board, so they move and grow with it. */
  board:
    'absolute inset-0 cursor-grab touch-pan-y bg-position-(--at) bg-size-(--gap) active:cursor-grabbing',
  /* Hidden until the size of the board is known. Before that, nothing would be in its place. */
  space:
    'pointer-events-none invisible absolute top-0 left-0 origin-top-left will-change-transform',
  wires: 'absolute top-0 left-0 size-px overflow-visible',
  wire: 'fill-none stroke-foreground/28 transition-[stroke] duration-200 group-data-[flowing=true]/wire:stroke-[#4d7cdc]/45 group-data-[near=true]/wire:stroke-foreground/60',
  hit: 'pointer-events-auto fill-none stroke-transparent',
  lights: 'fill-[#4d7cdc] opacity-0 transition-opacity duration-300 dark:fill-[#8fb0f2]',
  draft: 'fill-none stroke-[#4d7cdc]',
  cut: 'pointer-events-auto absolute -top-3 -left-3 inline-flex size-6 cursor-pointer items-center justify-center rounded-full bg-card text-muted-foreground opacity-0 shadow-sm ring-1 ring-foreground/12 outline-none transition-[opacity,color] duration-150 before:absolute before:-inset-2.5 hover:text-destructive hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring data-[near=true]:opacity-100 *:[svg]:size-3.5',
  /* The engine puts it in its place. */
  node: 'group/node pointer-events-auto absolute top-0 left-0 origin-[50%_20%] text-card-foreground will-change-transform data-[lifted=true]:z-10',
  card: `absolute inset-0 rounded-[18px] bg-card shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_14px_rgb(0_0_0/0.06)] ring-1 ring-foreground/9 transition-[box-shadow,scale,opacity] duration-220 ${spring} group-data-[lifted=true]/node:scale-[1.035] group-data-[lifted=true]/node:shadow-[0_18px_44px_rgb(0_0_0/0.2)] group-data-[state=done]/node:ring-[#12a150]/70 group-data-[state=failed]/node:ring-2 group-data-[state=failed]/node:ring-[#e5484d] group-data-[state=running]/node:ring-2 group-data-[state=running]/node:ring-[#4d7cdc] motion-reduce:transition-none starting:scale-70 starting:opacity-0`,
  head: 'relative flex w-full items-center gap-2.5 rounded-[18px] px-2.5 text-left outline-none select-none focus-visible:ring-3 focus-visible:ring-ring',
  movable: 'cursor-grab touch-none active:cursor-grabbing',
  icon: 'flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-muted-foreground text-white *:[svg]:size-4.5',
  title: 'block truncate leading-5 font-medium',
  note: 'block truncate text-[0.8125rem] leading-4.5 text-muted-foreground',
  port: 'absolute flex max-w-[56%] items-center gap-2 text-[0.8125rem] text-muted-foreground outline-none',
  input: 'left-0 -translate-x-2 pr-2',
  output: 'right-0 translate-x-2 flex-row-reverse pl-2',
  usable:
    'cursor-pointer rounded-lg hover:text-foreground focus-visible:text-foreground focus-visible:ring-2 focus-visible:ring-ring',
  pull: 'cursor-crosshair touch-none',
  dot: `relative size-4 shrink-0 rounded-full bg-card ring-1 ring-foreground/22 transition-[scale] duration-220 ${spring} after:absolute after:inset-1 after:rounded-full after:bg-foreground/35 after:transition-colors after:duration-150 group-hover/port:scale-120 data-[lit=true]:scale-140 data-[used=true]:after:bg-foreground/70 data-[lit=true]:after:bg-[#4d7cdc]`,
  menu: `absolute z-20 w-48 origin-top-left rounded-[18px] bg-card p-1.5 text-card-foreground shadow-[0_12px_40px_rgb(0_0_0/0.18)] ring-1 ring-foreground/9 transition-[scale,opacity] duration-200 ${spring} starting:scale-85 starting:opacity-0`,
  choice:
    'flex min-h-11 w-full cursor-pointer items-center gap-2.5 rounded-xl px-2 text-left font-medium outline-none hover:bg-foreground/6 focus-visible:bg-foreground/6',
  choiceIcon:
    'flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-muted-foreground text-white *:[svg]:size-3.5',
  tools:
    'absolute right-3 bottom-3 flex rounded-[14px] bg-card p-1 shadow-sm ring-1 ring-foreground/9',
  tool,
  hint: 'pointer-events-none absolute top-3 left-1/2 w-max max-w-[calc(100%-2rem)] -translate-x-1/2 rounded-full bg-foreground px-3.5 py-1.5 text-[0.8125rem] text-background transition-[opacity,translate] duration-200 starting:-translate-y-2 starting:opacity-0',
} as const;
