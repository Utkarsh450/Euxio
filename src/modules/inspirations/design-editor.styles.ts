const button =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-small font-medium transition duration-150 disabled:cursor-default disabled:opacity-60';

export const designEditorStyles = {
  dialog:
    'm-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100%-2rem),27rem)] floating overflow-y-auto overscroll-contain rounded-[28px] shadow-2xl backdrop:bg-background/60 backdrop:backdrop-blur-md',
  form: 'grid gap-2.5 p-5',
  head: 'mb-1.5 flex items-center justify-between pl-1',
  title: 'text-[1.25rem] font-semibold tracking-tight',
  close:
    '-mr-1.5 inline-flex size-11 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground',
  failure: 'px-1 text-small text-destructive empty:hidden',
  actions: 'mt-2 grid grid-cols-2 gap-2.5',
  sure: 'mt-1 rounded-[20px] bg-destructive/10 p-4',
  question: 'text-small text-pretty wrap-anywhere',
  quiet: `${button} bg-secondary hover:opacity-85`,
  save: `${button} bg-foreground text-background hover:opacity-85`,
  danger: `${button} bg-[#c9000f] text-white hover:bg-[#ad000d]`,
} as const;
