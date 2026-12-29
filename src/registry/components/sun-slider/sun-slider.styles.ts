export const sunSliderStyles = {
  root: 'relative isolate aspect-[16/11] w-88 max-w-full overflow-hidden rounded-[26px] shadow-[0_1px_2px_rgb(0_0_0/0.1),0_22px_44px_-24px_rgb(0_0_0/0.45)] has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
  scene: 'absolute inset-0 size-full',
  /* The whole picture is the slider. */
  input: 'absolute inset-0 m-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing',
  time: 'pointer-events-none absolute top-4 left-5 text-[1.75rem] leading-none font-semibold tracking-tight text-white tabular-nums [text-shadow:0_1px_10px_rgb(0_0_0/0.45)]',
  label:
    'pointer-events-none absolute top-13 left-5 text-sm font-medium text-white [text-shadow:0_1px_8px_rgb(0_0_0/0.6)]',
} as const;
