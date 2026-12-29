import { LoaderCircle, Search, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { useDismiss } from '@/registry/core/dismiss';
import { instant, spring } from '@/registry/core/motion';
import { cn } from '@/registry/core/utils';
import { useSearch } from './expanding-search.hook';
import { keepInView, SearchPopup } from './expanding-search.popup';
import { expandingSearchStyles as styles } from './expanding-search.styles';
import type { ExpandingSearchProps, SearchResult } from './expanding-search.types';
import { moveActive } from './expanding-search.view';

const CLOSED = 48;
const OPEN = 288;
const stretch = { ...spring, bounce: 0.2, visualDuration: 0.34 } as const;
/** No bounce, or the circle would be squashed for a moment. */
const shrink = { ...spring, visualDuration: 0.24 } as const;

/** An icon that opens into a search field, with results, empty and error states. */
export function ExpandingSearch({
  onSearch,
  onSelect,
  label = 'Search',
  placeholder = 'Search',
  delay = 200,
  className,
  ...props
}: ExpandingSearchProps) {
  const [open, setOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const id = useId();
  const search = useSearch(onSearch, delay);
  const { query, results, view } = search;
  const reducedMotion = useReducedMotion();
  const showPopup = open && listOpen && view !== 'none';
  const showOptions = showPopup && view === 'results';

  function change(next: string) {
    search.change(next);
    setActive(-1);
    setListOpen(true);
  }
  function close(returnFocus: boolean) {
    change('');
    setOpen(false);
    if (returnFocus) openButton.current?.focus();
  }
  function choose(result: SearchResult) {
    close(true);
    onSelect(result);
  }
  function openField() {
    // Focus in the same click, or phones will not show their keyboard.
    flushSync(() => setOpen(true));
    input.current?.focus();
  }

  useDismiss(open, root, (reason) => {
    // Typed text is kept when people click away.
    if (reason === 'outside') {
      if (query) setListOpen(false);
      else close(false);
    } else if (query) {
      change('');
      input.current?.focus();
    } else close(true);
  });

  function onKeyDown(event: KeyboardEvent) {
    if (!showOptions) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive(moveActive(active, event.key === 'ArrowDown' ? 1 : -1, results.length));
    }
    const result = results[Math.max(0, active)];
    if (event.key === 'Enter' && result && !event.nativeEvent.isComposing) {
      event.preventDefault();
      choose(result);
    }
  }

  return (
    <motion.div
      ref={root}
      initial={false}
      animate={{ width: open ? OPEN : CLOSED }}
      transition={reducedMotion ? instant : open ? stretch : shrink}
      className={cn(styles.root, className)}
    >
      <div {...props} className={styles.field}>
        <button
          ref={openButton}
          type="button"
          aria-label={open ? `Go to ${label.toLowerCase()} field` : label}
          aria-expanded={open}
          onClick={openField}
          className={styles.open}
        >
          <Search aria-hidden className={styles.icon} />
        </button>
        <input
          ref={input}
          inert={!open}
          type="text"
          role="combobox"
          enterKeyHint="search"
          autoComplete="off"
          aria-label={label}
          aria-autocomplete="list"
          aria-expanded={showOptions}
          aria-controls={`${id}-list`}
          aria-activedescendant={showOptions && active >= 0 ? `${id}-${active}` : undefined}
          placeholder={placeholder}
          value={query}
          onChange={(event) => change(event.target.value)}
          onFocus={() => setListOpen(true)}
          onKeyDown={onKeyDown}
          className={styles.input}
        />
        <button
          type="button"
          inert={!open}
          aria-label={query ? 'Clear' : 'Close search'}
          onClick={() => {
            if (!query) {
              close(true);
              return;
            }
            change('');
            input.current?.focus();
          }}
          className={styles.close}
        >
          <X aria-hidden className={cn(styles.closeIcon, search.busy && styles.away)} />
          <span aria-hidden className={cn(styles.busy, !search.busy && styles.away)}>
            <LoaderCircle className={styles.spinner} />
          </span>
        </button>
      </div>
      <AnimatePresence>
        {showPopup && (
          <SearchPopup view={view}>
            {view === 'loading' && (
              <div aria-hidden className={styles.skeleton}>
                <div className={cn(styles.bone, 'w-3/5')} />
                <div className={cn(styles.bone, 'w-4/5')} />
              </div>
            )}
            {view === 'empty' && <p className={styles.message}>No results for “{query.trim()}”</p>}
            {view === 'error' && (
              <div className={styles.error}>
                <span>{search.error}</span>
                <button
                  type="button"
                  onClick={() => {
                    search.retry();
                    input.current?.focus();
                  }}
                  className={styles.retry}
                >
                  Retry
                </button>
              </div>
            )}
            {view === 'results' && (
              <div id={`${id}-list`} role="listbox" aria-label={label}>
                {results.map((result, index) => (
                  // The field keeps the focus and handles the keys.
                  // oxlint-disable-next-line jsx-a11y/click-events-have-key-events
                  <div
                    key={result.id}
                    id={`${id}-${index}`}
                    ref={(node) => {
                      if (node && index === active) keepInView(node);
                    }}
                    role="option"
                    tabIndex={-1}
                    aria-selected={index === active}
                    onPointerMove={() => setActive(index)}
                    onPointerDown={(event) => event.preventDefault()}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => choose(result)}
                    className={cn(styles.option, index === active && styles.active)}
                  >
                    <span className={styles.name}>{result.label}</span>
                    {result.detail && <span className={styles.detail}>{result.detail}</span>}
                  </div>
                ))}
              </div>
            )}
          </SearchPopup>
        )}
      </AnimatePresence>
      <output className="sr-only">
        {showPopup && view === 'loading' && 'Searching'}
        {showPopup && view === 'empty' && 'No results'}
        {showPopup && view === 'error' && search.error}
        {showOptions && `${results.length} ${results.length === 1 ? 'result' : 'results'}`}
      </output>
    </motion.div>
  );
}
