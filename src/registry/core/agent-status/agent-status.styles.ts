export const agentStatusStyles = {
  mark: 'inline-flex h-5.5 shrink-0 items-center gap-1 rounded-md pr-2 pl-1.5 text-xs font-medium whitespace-nowrap *:[svg]:size-3.5',
  /* For good news and for waiting in line: only the sign has a color, so the eye goes to what needs it. */
  quiet:
    'inline-flex h-5.5 shrink-0 items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground *:[svg]:size-3.5',
  icon: 'size-4 shrink-0',
  /* It says that work goes on. Without motion it stands still, and its shape says the same. */
  running: 'motion-safe:animate-spin',
  face: 'flex size-5 shrink-0 items-center justify-center rounded-full text-[0.6875rem] font-semibold text-white *:[svg]:size-3',
} as const;

/** A white card that stands a little above the page. In dark mode only its rim shows that. */
export const agentCard =
  'rounded-[20px] bg-card text-card-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.08),0_1px_2px_rgb(0_0_0/0.05),0_4px_12px_rgb(0_0_0/0.04),0_12px_24px_rgb(0_0_0/0.04)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.12)]';

const good = 'text-emerald-800 dark:text-emerald-300';
const bad = 'text-red-700 dark:text-red-300';

export const statusColors = {
  queued: 'text-muted-foreground',
  running: 'text-[#33579f] dark:text-[#b8ccf8]',
  waiting: 'text-amber-800 dark:text-amber-300',
  done: good,
  failed: bad,
  stopped: 'text-muted-foreground',
  approved: good,
  rejected: bad,
  expired: 'text-muted-foreground',
} as const;

/** The same color, very light, behind the word. */
export const statusTints = {
  queued: 'bg-foreground/6',
  running: 'bg-[#4d7cdc]/12',
  waiting: 'bg-amber-500/16',
  done: 'bg-emerald-500/12',
  failed: 'bg-red-500/10',
  stopped: 'bg-foreground/6',
  approved: 'bg-emerald-500/12',
  rejected: 'bg-red-500/10',
  expired: 'bg-foreground/6',
} as const;
