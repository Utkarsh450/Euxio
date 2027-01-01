import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { useNavigate } from 'react-router';
import { useRecent } from '@/modules/user/recent';
import { moveIndex, searchItems, startItems } from './command-search.filter';
import { useCommandSearchStore } from './command-search.store';
import type { SearchItem } from './command-search.types';

/** Opens or closes search with Cmd+K or Ctrl+K. */
function useSearchShortcut(dialog: RefObject<HTMLDialogElement | null>) {
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key.toLowerCase() !== 'k' || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      const { open, setOpen } = useCommandSearchStore.getState();
      // Escape closes the dialog at once, but it only tells us a moment later.
      if (open && !dialog.current?.open) dialog.current?.showModal();
      else setOpen(!open);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dialog]);
}

/** The browser's own dialog keeps the focus inside, and gives it back at the end. */
export function useSearchDialog() {
  const { open, session, setOpen } = useCommandSearchStore();
  const ref = useRef<HTMLDialogElement>(null);
  useSearchShortcut(ref);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return {
    ref,
    open,
    session,
    show: () => setOpen(true),
    close: () => setOpen(false),
    /** The news of an earlier closing can arrive when it is open again. */
    closed: () => {
      if (!ref.current?.open) setOpen(false);
    },
  };
}

const keySteps: Readonly<Record<string, 1 | -1>> = {
  ArrowDown: 1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowLeft: -1,
};

/** What is typed and chosen while search is open. */
export function useCommandSearch(items: readonly SearchItem[], close: () => void) {
  const navigate = useNavigate();
  const recent = useRecent();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<string | null>(null);
  const [active, setActive] = useState(-1);
  const isStart = query.trim() === '' && topic === null;
  const start = startItems(items, recent.slugs);
  const results = isStart
    ? start.items
    : searchItems(topic ? items.filter((item) => item.topic === topic) : items, query);

  // The best match is ready for Enter. Before that, nothing is chosen for you.
  function change(nextQuery: string, nextTopic: string | null) {
    setQuery(nextQuery);
    setTopic(nextTopic);
    setActive(nextQuery.trim() === '' && nextTopic === null ? -1 : 0);
  }

  function choose(item: SearchItem | undefined) {
    if (!item) return;
    close();
    void navigate(`/components/${item.slug}`);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    const step = keySteps[event.key];
    // Left and right belong to the text, once there is some.
    const isSideways = event.key === 'ArrowLeft' || event.key === 'ArrowRight';
    if (step && (!isSideways || (isStart && query === ''))) {
      setActive(moveIndex(active, step, results.length));
    } else if (event.key === 'Enter') choose(results[active]);
    else if (event.key === 'Backspace' && query === '' && topic !== null) change('', null);
    else return;
    event.preventDefault();
  }

  return {
    query,
    topic,
    results,
    active,
    isStart,
    isRecent: start.isRecent,
    clearRecent: () => {
      recent.clear();
      setActive(-1);
    },
    setActive,
    changeQuery: (value: string) => change(value, topic),
    toggleTopic: (value: string) => change(query, value === topic ? null : value),
    choose,
    handleKeyDown,
  };
}
