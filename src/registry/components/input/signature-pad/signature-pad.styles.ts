export const signaturePadStyles = {
  root: 'w-80 max-w-full rounded-2xl bg-card p-2 text-card-foreground ring-1 ring-border',
  disabled: 'pointer-events-none opacity-50',
  pad: 'relative aspect-[320/176] w-full rounded-xl',
  drawing: 'absolute inset-0 size-full cursor-crosshair touch-none fill-foreground',
  line: 'pointer-events-none absolute inset-x-6 bottom-11 border-b border-border',
  hint: 'pointer-events-none absolute inset-x-0 bottom-4 text-center text-xs text-muted-foreground transition-opacity duration-200',
  input:
    "absolute inset-x-6 bottom-11 h-16 bg-transparent text-center font-['Snell_Roundhand','Segoe_Script','Brush_Script_MT',cursive] text-3xl outline-none! placeholder:font-sans placeholder:text-sm placeholder:text-muted-foreground",
  typing: 'has-focus-visible:ring-2 has-focus-visible:ring-ring',
  bar: 'flex items-center gap-1',
  button:
    'inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm font-medium outline-none transition hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent',
  first: 'mr-auto',
  icon: 'size-4',
} as const;
