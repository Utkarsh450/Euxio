import { ChevronDown, PanelLeft } from 'lucide-react';
import { useId, useState, type ReactNode } from 'react';
import { LibraryNav } from './library-nav.component';
import { libraryNavStyles as styles } from './library-nav.styles';

/** The page around everything in the library: the navigation beside it, or above it on a phone. */
export function LibraryShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={styles.root}>
      <div className={styles.aside}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={styles.toggle}
        >
          <PanelLeft aria-hidden className={styles.icon} />
          Browse the library
          <ChevronDown aria-hidden className={styles.toggleArrow} />
        </button>
        <nav id={id} aria-label="Library" data-open={open ? '' : undefined} className={styles.nav}>
          <LibraryNav onFollow={() => setOpen(false)} />
        </nav>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
