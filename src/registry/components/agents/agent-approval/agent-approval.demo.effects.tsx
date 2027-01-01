const BARS = 48;
const bars = Array.from({ length: BARS }, (_, at) => at);
const number = new Intl.NumberFormat('en-US');

/** How much of a table goes away. */
export function RowsGone({ before, gone, note }: { before: number; gone: number; note: string }) {
  const stay = BARS - Math.max(1, Math.round((gone / before) * BARS));
  return (
    <div>
      <p className="flex items-baseline gap-1.5 tabular-nums">
        <span className="text-muted-foreground line-through">{number.format(before)}</span>
        <span className="font-medium">{number.format(before - gone)} customers</span>
        <span className="ml-auto text-muted-foreground">−{number.format(gone)}</span>
      </p>
      <div aria-hidden className="my-2 flex h-5 gap-0.5">
        {bars.map((at) => (
          <span
            key={at}
            className={`grow rounded-[2px] ${at < stay ? 'bg-foreground/14' : 'bg-red-500'}`}
          />
        ))}
      </div>
      <p className="text-muted-foreground">{note}</p>
    </div>
  );
}

const colors = ['#8a4bd0', '#1c6fd6', '#b3560b', '#0f7a55'];

/** Who gets it. */
export function People({ names, all, note }: { names: string[]; all: number; note: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <span aria-hidden className="flex -space-x-1.5">
        {names.map((name, at) => (
          <span
            key={name}
            style={{ backgroundColor: colors[at % colors.length] }}
            className="flex size-6 items-center justify-center rounded-full text-[0.6875rem] font-semibold text-white ring-2 ring-card"
          >
            {name.slice(0, 1)}
          </span>
        ))}
      </span>
      <span className="min-w-0">
        <span className="font-medium">{number.format(all)} people</span>
        <span className="block text-muted-foreground">{note}</span>
      </span>
    </div>
  );
}
