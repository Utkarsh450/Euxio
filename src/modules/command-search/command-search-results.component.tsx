import { PreviewPicture } from '@/shared/ui/preview-picture';
import { commandSearchStyles } from './command-search.styles';
import type { SearchItem } from './command-search.types';

const styles = commandSearchStyles();

interface CommandSearchResultsProps {
  id: string;
  optionId: (index: number) => string;
  items: readonly SearchItem[];
  active: number;
  /** Large pictures side by side, or rows with a description. */
  look: 'pictures' | 'rows';
  onPoint: (index: number) => void;
  onChoose: (item: SearchItem) => void;
}

/** The focus stays in the field. It tells screen readers which of these is chosen. */
export function CommandSearchResults({
  id,
  optionId,
  items,
  active,
  look,
  onPoint,
  onChoose,
}: CommandSearchResultsProps) {
  const isRow = look === 'rows';
  return (
    <div
      role="listbox"
      id={id}
      aria-label="Components"
      aria-orientation={isRow ? 'vertical' : 'horizontal'}
      hidden={items.length === 0}
      className={isRow ? styles.list() : styles.strip()}
    >
      {items.map((item, index) => (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- the input handles the keys
        <div
          key={item.slug}
          id={optionId(index)}
          role="option"
          tabIndex={-1}
          aria-selected={index === active}
          ref={(node) => {
            if (index === active) node?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
          }}
          onPointerMove={() => onPoint(index)}
          onClick={() => onChoose(item)}
          className={isRow ? styles.option() : styles.card()}
        >
          <span className={isRow ? styles.optionPicture() : styles.cardPicture()}>
            <PreviewPicture slug={item.slug} className={styles.picture()} />
          </span>
          {isRow ? (
            <span className="min-w-0">
              <span className={styles.name()}>{item.name}</span>
              <span className={styles.description()}>{item.description}</span>
            </span>
          ) : (
            <span className={styles.cardName()}>{item.name}</span>
          )}
        </div>
      ))}
    </div>
  );
}
