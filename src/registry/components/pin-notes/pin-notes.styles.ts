import { agentCard } from '@/registry/core/agent-status';

/** `--pin` is the color of the pins. Change it with a class or a style. */
export const pinNotesStyles = {
  root: 'w-full max-w-sm text-[0.8125rem] leading-5 [--pin:#4873cd]',
  frame: 'relative',
  layer: 'pointer-events-none absolute inset-0 *:pointer-events-auto',
  /* It covers the design, so its own buttons rest while you choose. */
  shield: 'absolute inset-0 z-10 cursor-crosshair',
  part: 'group absolute -m-1 box-content cursor-crosshair rounded-lg border border-dashed border-(--pin)/70 p-[3px] outline-none transition-colors duration-150 hover:border-solid hover:border-(--pin) hover:bg-(--pin)/12 focus-visible:border-solid focus-visible:border-(--pin) focus-visible:bg-(--pin)/12 focus-visible:ring-2 focus-visible:ring-(--pin)',
  partName:
    'pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 rounded-md bg-(--pin) px-2 py-0.5 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100',
  active: 'pointer-events-none! absolute -m-1 box-content rounded-lg border-2 border-(--pin) p-0.5',
  pin: 'absolute z-10 -mt-6 -ml-1.5 flex size-7 cursor-pointer items-center justify-center rounded-full rounded-bl-[3px] bg-(--pin) text-xs font-semibold text-white tabular-nums shadow-[0_0_0_2px_#fff,0_3px_8px_rgb(0_0_0/0.28)] outline-none before:absolute before:-inset-2 focus-visible:ring-4 focus-visible:ring-(--pin)/50',
  note: `${agentCard} absolute z-20 m-0 overflow-hidden border-0 p-0 text-left shadow-xl!`,
  noteHead: 'flex h-9 items-center gap-2 pr-1.5 pl-3 text-xs text-muted-foreground',
  noteName: 'min-w-0 grow truncate font-medium',
  remove:
    'relative flex size-7 cursor-pointer items-center justify-center rounded-md outline-none before:absolute before:-inset-1.5 hover:bg-foreground/7 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring *:[svg]:size-3.5',
  /* 16 pixels on touch screens, or iPhones zoom in. The caret shows where you are. */
  field:
    'block h-18 w-full resize-none bg-transparent px-3 py-0.5 text-[0.8125rem] leading-5 outline-none placeholder:text-muted-foreground pointer-coarse:text-base',
  noteFoot: 'flex h-12 items-center justify-between gap-2 pr-2 pl-3',
  hint: 'text-xs text-muted-foreground pointer-coarse:invisible',
  bar: `${agentCard} mt-3 flex min-h-12 items-center gap-1.5 p-2`,
  status: 'min-w-0 grow truncate pl-1.5 text-muted-foreground',
} as const;
