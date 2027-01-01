import { byTopic, ofKind, useKind } from '@/modules/library/showcase';
import { CatalogTopic } from './catalog-topic.component';
import { catalogStyles as styles } from './catalog.styles';

const titles = {
  all: 'Components',
  components: 'Single components',
  blocks: 'Blocks',
  widgets: 'Widgets',
  workspace: 'Workspace',
} as const;

/** The whole library in pictures, category by category. The side navigation chooses a part of it. */
export function Catalog() {
  const kind = useKind();
  const topics = byTopic(kind);
  return (
    <article>
      <h1 className={styles.title}>{titles[kind]}</h1>
      <p className={styles.lead}>
        {ofKind(kind).length} to try, sorted by what they are for. Open one to play with it, change
        it and copy it.
      </p>
      {topics.length > 1 && (
        <nav aria-label="Categories" className={styles.jumps}>
          {topics.map(({ value, label, items }) => (
            <a key={value} href={`#${value}`} className={styles.jump}>
              {label} <span className={styles.count}>{items.length}</span>
            </a>
          ))}
        </nav>
      )}
      {topics.map(({ value, label, text, items }) => (
        <CatalogTopic key={value} id={value} label={label} text={text} items={items} kind={kind} />
      ))}
    </article>
  );
}
