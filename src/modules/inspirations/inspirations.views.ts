import { apiUrl } from '@/modules/account';
import { sendViews } from './inspirations.api';

/** Half of the card for one second counts as seen. Scrolling past does not. */
const PART = 0.5;
const SECONDS = 1000;
const TOGETHER = 700;
/** The server takes no more at once. */
const MOST = 50;

const sent = new Set<string>();
const waiting = new Set<string>();
let timer: ReturnType<typeof setTimeout> | undefined;

function flush() {
  timer = undefined;
  const slugs = [...waiting].slice(0, MOST);
  for (const slug of slugs) waiting.delete(slug);
  // A view that gets lost is no reason to bother anyone.
  sendViews(slugs).catch(() => {});
  if (waiting.size > 0) timer = setTimeout(flush, TOGETHER);
}

function count(slug: string) {
  if (sent.has(slug)) return;
  sent.add(slug);
  waiting.add(slug);
  timer ??= setTimeout(flush, TOGETHER);
}

/** Counts a design once per visit when its card was really looked at. Cards of a row go together. */
export function countWhenSeen(card: Element, slug: string): () => void {
  if (!apiUrl || sent.has(slug) || typeof IntersectionObserver === 'undefined') return () => {};
  let looking: ReturnType<typeof setTimeout> | undefined;
  const observer = new IntersectionObserver(
    ([entry]) => {
      clearTimeout(looking);
      if (!entry?.isIntersecting) return;
      looking = setTimeout(() => {
        // A tab in the background shows nothing to anyone.
        if (document.visibilityState !== 'visible') return;
        observer.disconnect();
        count(slug);
      }, SECONDS);
    },
    { threshold: PART },
  );
  observer.observe(card);
  return () => {
    clearTimeout(looking);
    observer.disconnect();
  };
}
