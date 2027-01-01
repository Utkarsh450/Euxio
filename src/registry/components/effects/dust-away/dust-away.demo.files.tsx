/* Small things that look like the real ones: paper with a folded corner, a printed photo, a sheet.
   Made of plain boxes, so their dust has the right colors too. */

const paper =
  'relative block h-12 w-9.5 shrink-0 overflow-hidden rounded-[3px] bg-[#fdfdfc] shadow-[0_0_0_0.5px_rgb(0_0_0/0.18),0_1px_2px_rgb(0_0_0/0.14),0_4px_8px_-2px_rgb(0_0_0/0.16)]';

/** The corner that is folded over: behind it the page is missing, and it throws a shadow. */
function Fold() {
  return (
    <span
      aria-hidden
      className="absolute top-0 right-0 size-2.75 rounded-bl-[2px] bg-[#e3e3e6] bg-[linear-gradient(225deg,transparent_50%,#f6f6f7_50%,#d6d6da)] shadow-[-1px_1px_1.5px_rgb(0_0_0/0.16)]"
    />
  );
}

const lines = [70, 100, 92, 100, 58];

export function Letter({ tab, color }: { tab: string; color: string }) {
  return (
    <span aria-hidden className={paper}>
      <Fold />
      <span className="absolute inset-x-1.25 top-2 block h-[3px] w-4 rounded-[1px] bg-[#3c3c43]" />
      <span className="absolute inset-x-1.25 top-4 flex flex-col gap-[2.5px]">
        {lines.map((width, index) => (
          <span
            key={index}
            style={{ width: `${width}%` }}
            className="block h-[1.5px] rounded-full bg-[#b4b4bb]"
          />
        ))}
      </span>
      <span
        style={{ backgroundColor: color }}
        className="absolute bottom-1 left-0 rounded-r-[2px] px-1 text-[6.5px] leading-[10px] font-bold tracking-wide text-white"
      >
        {tab}
      </span>
    </span>
  );
}

const bars = [34, 52, 44, 70, 62, 92];

export function Sheet() {
  return (
    <span aria-hidden className={paper}>
      <Fold />
      <span className="absolute top-2 left-1.25 block h-[3px] w-4.5 rounded-[1px] bg-[#1d6f42]" />
      <span className="absolute inset-x-1.25 top-4 flex h-3.75 items-end gap-[1.5px] border-b border-[#c9c9cf]">
        {bars.map((height) => (
          <span
            key={height}
            style={{ height: `${height}%` }}
            className="block grow rounded-t-[1px] bg-[#2e9b62]"
          />
        ))}
      </span>
      <span className="absolute inset-x-1.25 bottom-1.5 grid grid-cols-3 gap-[1.5px]">
        {lines.map((_, index) => (
          <span key={index} className="block h-[3px] bg-[#dcebe2]" />
        ))}
        <span className="block h-[3px] bg-[#9fd0b4]" />
      </span>
    </span>
  );
}

export function Photo({ src }: { src: string }) {
  return (
    <span
      aria-hidden
      className="block h-9.5 w-12 shrink-0 -rotate-3 rounded-[3px] bg-white p-0.5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.16),0_1px_2px_rgb(0_0_0/0.16),0_5px_9px_-2px_rgb(0_0_0/0.22)]"
    >
      <img src={src} alt="" draggable={false} className="size-full rounded-[1.5px] object-cover" />
    </span>
  );
}
