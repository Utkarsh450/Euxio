import type { RefObject } from 'react';
import { errorReportsStyles as styles } from './error-reports.styles';

/** It can take the focus when a row is gone. */
export function ErrorsHead({ heading }: { heading?: RefObject<HTMLHeadingElement | null> }) {
  return (
    <>
      <h1 id="errors" ref={heading} tabIndex={-1} className={styles.title}>
        Errors
      </h1>
      <p className={styles.lead}>What went wrong for visitors and on the server, latest first.</p>
    </>
  );
}
