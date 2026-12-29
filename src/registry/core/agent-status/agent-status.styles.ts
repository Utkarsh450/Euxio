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

/** A white card with a hairline and a very small shadow. In dark mode the hairline is light. */
export const agentCard =
  'rounded-2xl bg-card text-card-foreground shadow-[0_0_0_0.5px_rgb(0_0_0/0.09),0_1px_1px_-0.5px_rgb(0_0_0/0.09),0_3px_8px_-3px_rgb(0_0_0/0.07)] dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.16),0_2px_6px_rgb(0_0_0/0.3)]';

const good = 'text-emerald-800 dark:text-emerald-300';
const bad = 'text-red-700 dark:text-red-300';

export const statusColors = {
  queued: 'text-muted-foreground',
  running: 'text-blue-700 dark:text-blue-300',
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
  running: 'bg-blue-500/12',
  waiting: 'bg-amber-500/16',
  done: 'bg-emerald-500/12',
  failed: 'bg-red-500/10',
  stopped: 'bg-foreground/6',
  approved: 'bg-emerald-500/12',
  rejected: 'bg-red-500/10',
  expired: 'bg-foreground/6',
} as const;
