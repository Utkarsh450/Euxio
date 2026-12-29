import { sendLike } from './inspirations.api';
import { useInspirationsStore } from './inspirations.store';

/** What each design should become. While one is in here, a request for it is under way. */
const wanted = new Map<string, boolean>();

const read = (slug: string) => {
  const { counts, liked } = useInspirationsStore.getState();
  return { liked: liked.includes(slug), likes: counts[slug]?.likes ?? 0 };
};

/**
 * Shows the change at once and saves it behind. Quick clicks send only the last wish, one request
 * at a time. Returns false when it could not be saved and was taken back.
 */
export async function toggleLike(slug: string): Promise<boolean> {
  const { showLike } = useInspirationsStore.getState();
  const before = read(slug);
  const liked = !before.liked;
  showLike(slug, liked, Math.max(0, before.likes + (liked ? 1 : -1)));
  const isBusy = wanted.has(slug);
  wanted.set(slug, liked);
  if (isBusy) return true;

  let saved = before;
  try {
    for (;;) {
      const wish = wanted.get(slug) ?? false;
      if (wish === saved.liked) break;
      // oxlint-disable-next-line no-await-in-loop -- the next one depends on this answer
      saved = { liked: wish, likes: await sendLike(slug, wish) };
    }
    showLike(slug, saved.liked, saved.likes);
    return true;
  } catch {
    showLike(slug, saved.liked, saved.likes);
    return false;
  } finally {
    wanted.delete(slug);
  }
}
