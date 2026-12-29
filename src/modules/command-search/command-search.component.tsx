import { Search } from 'lucide-react';
import { useHydrated } from '@/shared/lib/use-hydrated';
import { CommandSearchPanel } from './command-search-panel.component';
import { useSearchDialog } from './command-search.hook';
import { commandSearchStyles } from './command-search.styles';
import type { SearchItem, SearchTopic } from './command-search.types';

const styles = commandSearchStyles();

function useShortcutLabel(): string {
  const hydrated = useHydrated();
  return hydrated && !/mac|iphone|ipad/i.test(navigator.userAgent) ? 'Ctrl K' : '⌘K';
}

interface CommandSearchProps {
  items: readonly SearchItem[];
  topics: readonly SearchTopic[];
}

export function CommandSearch({ items, topics }: CommandSearchProps) {
  const dialog = useSearchDialog();
  const shortcut = useShortcutLabel();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={dialog.show}
        className={styles.trigger()}
      >
        <Search aria-hidden className={styles.icon()} />
        <span className={styles.triggerLabel()}>
          Search <span className="sr-only">components</span>
        </span>
        <kbd aria-hidden className={styles.shortcut()}>
          {shortcut}
        </kbd>
      </button>
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions -- backdrop click; Escape already closes it */}
      <dialog
        ref={dialog.ref}
        aria-label="Search components"
        onClose={dialog.closed}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.close();
        }}
        className={styles.dialog()}
      >
        {dialog.open && (
          <CommandSearchPanel
            key={dialog.session}
            items={items}
            topics={topics}
            onClose={dialog.close}
          />
        )}
      </dialog>
    </>
  );
}
