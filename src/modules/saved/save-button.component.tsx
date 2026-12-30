import { Bookmark } from 'lucide-react';
import { useSavedStore } from './saved.store';

/** Saves a component. Each button only listens to its own component. */
export function SaveButton({ slug, name }: { slug: string; name: string }) {
  const saved = useSavedStore((state) => state.slugs.includes(slug));
  const toggle = useSavedStore((state) => state.toggle);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      title={saved ? 'Saved' : 'Save'}
      onClick={() => toggle(slug)}
      className="group/save inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 hover:text-foreground aria-pressed:text-primary"
    >
      <Bookmark
        aria-hidden
        className="size-4 transition-transform duration-200 ease-spring group-aria-pressed/save:fill-current group-aria-pressed/save:drop-shadow-[0_0_6px_var(--primary)] motion-safe:group-active/save:scale-75"
      />
    </button>
  );
}
