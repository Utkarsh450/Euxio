import { useId, type ReactNode } from 'react';
import { SeasonCap } from '@/modules/marketing/seasons';
import { componentPageStyles as styles } from './component-page.styles';

interface ComponentPartProps {
  title: string;
  /** At the end of the title row, for example a button to copy. */
  actions?: ReactNode;
  /** For content that brings its own surface. */
  bare?: boolean;
  hidden?: boolean;
  /** In winter, snow settles on this panel. */
  snow?: boolean;
  children: ReactNode;
}

/** One titled panel of the page. */
export function ComponentPart({
  title,
  actions,
  bare = false,
  hidden = false,
  snow = false,
  children,
}: ComponentPartProps) {
  const id = useId();
  return (
    <section aria-labelledby={id} hidden={hidden} className={styles.part}>
      {snow && <SeasonCap />}
      <div className={styles.partHead}>
        <h2 id={id} className={styles.partTitle}>
          {title}
        </h2>
        {actions}
      </div>
      {bare ? children : <div className={styles.partBody}>{children}</div>}
    </section>
  );
}
