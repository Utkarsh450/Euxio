export const colorWheelStyles = {
  root: 'w-72 max-w-full rounded-3xl border border-border bg-card p-4 text-card-foreground',
  head: 'flex items-center justify-between gap-3',
  label: 'text-sm font-medium',
  preview: 'rounded-full',
  hex: 'h-9 w-25 rounded-full bg-transparent text-center font-mono text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card aria-invalid:ring-3 aria-invalid:ring-destructive',
  /* White in the middle, every hue around it. Red is at the top. */
  wheel:
    'relative mx-auto mt-4 size-54 cursor-crosshair touch-none rounded-full bg-[radial-gradient(closest-side,#fff,rgb(255_255_255/0)),conic-gradient(#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]',
  dark: 'pointer-events-none absolute inset-0 rounded-full bg-black',
  handle:
    'absolute size-7 -translate-1/2 rounded-full border-3 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_8px_rgb(0_0_0/0.35)] outline-offset-3 has-focus-visible:outline-3 has-focus-visible:outline-ring',
  /* The line is 14 pixels thick, but takes the pointer on 44. */
  brightness:
    'mt-3 block h-11 w-full cursor-pointer touch-pan-y appearance-none rounded-full border-y-15 border-transparent bg-clip-padding outline-none [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-3 [&::-moz-range-thumb]:border-solid [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_5px_rgb(0_0_0/0.4)] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-3 [&::-webkit-slider-thumb]:border-solid [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.3),0_1px_5px_rgb(0_0_0/0.4)] focus-visible:[&::-webkit-slider-thumb]:outline-3 focus-visible:[&::-webkit-slider-thumb]:outline-ring focus-visible:[&::-moz-range-thumb]:outline-3 focus-visible:[&::-moz-range-thumb]:outline-ring',
  shades: 'm-0 mt-1 flex min-w-0 border-0 p-0 overflow-hidden rounded-2xl',
  shade:
    'h-11 min-w-0 flex-1 cursor-pointer outline-none transition-[flex-grow] duration-200 hover:grow-[1.6] focus-visible:grow-[1.6] focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset aria-pressed:grow-[1.6] motion-reduce:transition-none',
} as const;
