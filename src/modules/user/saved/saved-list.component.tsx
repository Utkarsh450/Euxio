import { Bookmark } from 'lucide-react';
import { Link } from 'react-router';
import { componentPath, libraryItems, preloadDemo } from '@/modules/library/showcase';
import { SaveButton } from './save-button.component';
import { SavedNote } from './saved-note.component';
import { useSavedStore } from './saved.store';

/** What you saved, the newest first. The side navigation reads the list. */
export function SavedList() {
  const slugs = useSavedStore((state) => state.slugs);
  const items = slugs.flatMap((slug) => libraryItems.filter((item) => item.slug === slug));
  return (
    <article className="max-w-[692px]">
      <h1 className="text-headline font-medium tracking-tight">Saved</h1>
      <div className="mt-3 text-body text-pretty text-muted-foreground">
        <SavedNote />
      </div>
      {items.length > 0 ? (
        <ul aria-label="Saved components" className="mt-8 divide-y divide-border/60">
          {items.map(({ slug, name, description }) => (
            <li key={slug} className="relative flex items-center gap-4 py-4">
              <div className="min-w-0 grow">
                <Link
                  to={componentPath(slug)}
                  onPointerEnter={() => preloadDemo(slug)}
                  className="text-body font-medium after:absolute after:inset-0"
                >
                  {name}
                </Link>
                <p className="truncate text-small text-muted-foreground">{description}</p>
              </div>
              {/* Above the link, which covers the whole row. */}
              <div className="relative">
                <SaveButton slug={slug} name={name} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 flex items-center gap-3 rounded-[22px] bg-muted p-5 text-small">
          <Bookmark aria-hidden className="size-4 shrink-0" />
          Nothing saved yet. Use the bookmark beside a component’s name.
        </p>
      )}
    </article>
  );
}
