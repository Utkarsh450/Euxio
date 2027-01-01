import type { Report } from './error-reports.types';

/** Nothing of ours broke: a harmless note of the browser, an extension, or a lost connection. */
const noise = [
  /^Script error\.?$/,
  /ResizeObserver loop/,
  /^(?:Failed to fetch|Load failed|NetworkError.*|The network connection was lost\.?)$/,
];
const quietNames = new Set(['AbortError', 'TimeoutError', 'NotAllowedError']);

/** What to send about a problem, or null when it says nothing about our code. */
export function toReport(error: unknown, path: string): Report | null {
  const known = error instanceof Error ? error : null;
  const message = known ? `${known.name}: ${known.message}` : `Thrown: ${String(error)}`;
  const stack = known?.stack ?? null;
  if (known && (quietNames.has(known.name) || noise.some((one) => one.test(known.message)))) {
    return null;
  }
  if (typeof error === 'string' && noise.some((one) => one.test(error))) return null;
  if (stack && /-extension:\/\//.test(stack)) return null;
  return {
    message: message.slice(0, 2000),
    stack: stack?.slice(0, 8000) ?? null,
    path: path.slice(0, 200),
  };
}

const steps: readonly (readonly [Intl.RelativeTimeFormatUnit, number])[] = [
  ['day', 86_400],
  ['hour', 3600],
  ['minute', 60],
];

/** For example "5 minutes ago". */
export function timeAgo(date: string, now = Date.now()): string {
  const seconds = Math.max(0, (now - Date.parse(date)) / 1000);
  const step = steps.find(([, size]) => seconds >= size);
  if (!step) return 'just now';
  const [unit, size] = step;
  return new Intl.RelativeTimeFormat('en').format(-Math.floor(seconds / size), unit);
}
