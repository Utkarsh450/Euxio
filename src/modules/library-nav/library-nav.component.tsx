import { lazy } from 'react';
import { useLocation } from 'react-router';
import { SafeLoad } from '@/modules/error-reports';
import { ofKind, slugAt, topics, useKind } from '@/modules/showcase';
import { LibraryNavParts } from './library-nav-parts.component';
import { LibraryNavStarted } from './library-nav-started.component';
import { LibraryNavTopic } from './library-nav-topic.component';
import { useCurrentInView } from './library-nav.hook';
import { useNavPeek } from './library-nav.peek';
import { libraryNavStyles as styles } from './library-nav.styles';

/** Brings the animation library along, so it loads only once a mouse points at a name. */
const LibraryNavPeek = lazy(async () => {
  const { LibraryNavPeek: Peek } = await import('./library-nav-peek.component');
  return { default: Peek };
});

/** The parts stay at the top. Below them every page and component by name. */
export function LibraryNav({ onFollow }: { onFollow: () => void }) {
  const { pathname } = useLocation();
  const kind = useKind();
  const { peek, wasUsed, show, hide } = useNavPeek();
  const list = useCurrentInView<HTMLDivElement>(kind);
  const openSlug = slugAt(pathname);
  const items = ofKind(kind);

  function follow() {
    hide();
    onFollow();
  }

  return (
    <>
      <LibraryNavParts kind={kind} openSlug={openSlug} />
      <div ref={list} onPointerLeave={hide} className={styles.list}>
        <LibraryNavStarted page={pathname.replace(/\/+$/, '')} onFollow={follow} />
        {topics.map(({ value, label }) => (
          <LibraryNavTopic
            key={value}
            label={label}
            items={items.filter(({ topic }) => topic === value)}
            kind={kind}
            openSlug={openSlug}
            onFollow={follow}
            onPeek={show}
          />
        ))}
      </div>
      {wasUsed && (
        <SafeLoad>
          <LibraryNavPeek peek={peek} />
        </SafeLoad>
      )}
    </>
  );
}
