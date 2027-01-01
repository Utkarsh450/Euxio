import { agentCard } from '@/registry/core/agent-status';

const tool =
  'relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground outline-none transition-[color,background-color] duration-150 before:absolute before:-inset-y-1.5 before:inset-x-0 hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none *:[svg]:size-4';

export const agentComposerStyles = {
  root: `${agentCard} relative w-full max-w-md text-sm leading-5.5 has-[textarea:focus-visible]:outline has-[textarea:focus-visible]:outline-foreground/50 has-[textarea:disabled]:opacity-60`,
  /* Many files scroll in here, so the text keeps its place. */
  files: 'relative flex max-h-29 flex-wrap gap-1.5 overflow-y-auto overscroll-contain p-2 pb-0',
  file: 'relative flex h-11 max-w-full min-w-0 items-center gap-2 overflow-hidden rounded-xl border border-border/80 pr-1 pl-2.5',
  fileFailed: 'border-red-500/40',
  fileIcon: 'size-4 shrink-0 text-muted-foreground',
  fileWords: 'min-w-0',
  fileName: 'block max-w-40 truncate text-[0.8125rem] leading-4 font-medium',
  fileNote: 'block max-w-40 truncate text-[0.8125rem] leading-4 text-muted-foreground tabular-nums',
  fileError: 'text-red-700 dark:text-red-300',
  fileTools: 'flex shrink-0 items-center',
  fileTool: `${tool} size-6 rounded-md *:[svg]:size-3.5`,
  track: 'absolute inset-x-0 bottom-0 h-0.5 bg-foreground/8',
  bar: 'size-full origin-left bg-[#3a62b8] transition-transform duration-200 ease-out motion-reduce:transition-none dark:bg-[#8fb0f2]',
  /* The text grows with what is written, and then scrolls. */
  scroll: 'max-h-44 overflow-y-auto overscroll-contain',
  field: 'grid',
  /* Both lie on each other, so they must break their lines at the same places. */
  text: 'col-start-1 row-start-1 min-h-16 w-full min-w-0 px-3.5 pt-3 pb-1.5 font-[inherit] text-sm leading-5.5 whitespace-pre-wrap wrap-anywhere pointer-coarse:text-base pointer-coarse:leading-6',
  mirror: 'pointer-events-none text-transparent select-none',
  mention: 'rounded-[0.25rem] bg-[#4d7cdc]/14 dark:bg-[#8fb0f2]/22',
  textarea:
    'block resize-none overflow-hidden bg-transparent outline-none placeholder:text-muted-foreground',
  error:
    'mx-2 mb-1 flex gap-2 rounded-lg bg-red-500/8 px-2.5 py-2 text-red-700 dark:text-red-300 *:[svg]:mt-0.5 *:[svg]:size-4 *:[svg]:shrink-0',
  errorText: 'min-w-0 wrap-anywhere',
  bottom: 'flex items-center gap-0.5 p-2',
  tool,
  note: 'mr-1.5 ml-auto min-w-0 truncate text-[0.8125rem] text-muted-foreground tabular-nums',
  noteLoud: 'text-red-700 dark:text-red-300',
  hint: 'pointer-coarse:hidden',
  send: 'relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-foreground text-background outline-none transition-[background-color,opacity,scale] duration-150 before:absolute before:-inset-1.5 before:rounded-full hover:bg-foreground/88 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-95 aria-disabled:cursor-default aria-disabled:bg-foreground/12 aria-disabled:text-foreground/55 aria-disabled:active:scale-100 *:[svg]:size-4',
  sendIcon: 'flex *:[svg]:size-4',
  drop: 'absolute inset-0 z-1 flex items-center justify-center gap-2 rounded-[inherit] border-2 border-dashed border-ring bg-card/92 font-medium *:[svg]:size-4',
  menu: `${agentCard} absolute inset-x-0 bottom-full z-10 mb-2 max-h-56 overflow-y-auto overscroll-contain p-1 outline-none data-below:top-full data-below:bottom-auto data-below:mt-2 data-below:mb-0`,
  option:
    'flex min-h-9 cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1 aria-selected:bg-foreground/6',
  optionIcon:
    'flex size-6 shrink-0 items-center justify-center text-muted-foreground *:[svg]:size-4',
  optionLabel: 'max-w-[60%] shrink-0 truncate font-medium',
  optionHint: 'min-w-0 truncate text-muted-foreground',
} as const;
