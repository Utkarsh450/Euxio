export const pixelYearStyles = {
  root: 'relative aspect-8/5 w-full max-w-2xl overflow-hidden rounded-[22px] bg-[#10172c] text-white shadow-[0_24px_44px_-22px_rgb(0_0_0/0.55)] select-none has-focus-visible:outline-3 has-focus-visible:outline-offset-4 has-focus-visible:outline-ring',
  head: 'pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-4 px-[3.4%] pt-[2.2%] text-[clamp(0.7rem,2.5cqw,0.95rem)] font-semibold',
  note: 'grid min-w-0 flex-1 *:col-start-1 *:row-start-1 *:truncate',
  slider:
    'absolute inset-x-0 bottom-0 m-0 h-[24%] w-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing',
} as const;
