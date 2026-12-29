import { Search, X } from 'lucide-react';
import { useId } from 'react';
import { CommandSearchResults } from './command-search-results.component';
import { useCommandSearch } from './command-search.hook';
import { commandSearchStyles } from './command-search.styles';
import type { SearchItem, SearchTopic } from './command-search.types';

const styles = commandSearchStyles();

interface CommandSearchPanelProps {
  items: readonly SearchItem[];
  topics: readonly SearchTopic[];
  onClose: () => void;
}

/** The field, the categories, and below them what was viewed last or what was found. */
export function CommandSearchPanel({ items, topics, onClose }: CommandSearchPanelProps) {
  const search = useCommandSearch(items, onClose);
  const id = useId();
  const optionId = (index: number) => `${id}-option-${index}`;
  const { results, isStart, isRecent, active, query, topic } = search;
  const hasResults = results.length > 0;

  return (
    <>
      <div className={styles.field()}>
        <Search aria-hidden className={styles.icon()} />
        <input
          type="text"
          role="combobox"
          aria-label="Search components"
          aria-expanded={hasResults}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={hasResults && active >= 0 ? optionId(active) : undefined}
          placeholder="Search components, e.g. slider, toast, chart"
          autoComplete="off"
          value={query}
          onChange={(event) => search.changeQuery(event.target.value)}
          onKeyDown={search.handleKeyDown}
          className={styles.input()}
        />
        <button type="button" aria-label="Close" onClick={onClose} className={styles.close()}>
          <X aria-hidden className={styles.icon()} />
        </button>
      </div>
      <div className={styles.panel()}>
        <p id={`${id}-topics`} className={styles.title()}>
          Categories
        </p>
        <fieldset aria-labelledby={`${id}-topics`} className={styles.chips()}>
          {topics.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === topic}
              onClick={() => search.toggleTopic(value)}
              className={styles.chip()}
            >
              {label}{' '}
              <span className={styles.chipCount()}>
                {items.filter((item) => item.topic === value).length}
              </span>
            </button>
          ))}
        </fieldset>
        {hasResults && (
          <div className={styles.head()}>
            <p className={styles.title()}>
              {isStart ? (isRecent ? 'Recently viewed' : 'Newest') : `${results.length} found`}
            </p>
            {isStart && isRecent && (
              <button type="button" onClick={search.clearRecent} className={styles.clear()}>
                Clear
              </button>
            )}
          </div>
        )}
        <CommandSearchResults
          id={`${id}-list`}
          optionId={optionId}
          items={results}
          topics={topics}
          active={active}
          look={isStart ? 'pictures' : 'rows'}
          onPoint={search.setActive}
          onChoose={search.choose}
        />
        <output className={hasResults ? 'sr-only' : styles.empty()}>
          {hasResults
            ? `${results.length} results`
            : `Nothing matches “${query}”${topic ? ' in this category' : ''}. Try “search” or “toast”.`}
        </output>
      </div>
    </>
  );
}
