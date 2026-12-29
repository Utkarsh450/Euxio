import type { RefObject } from 'react';
import { requestsStyles as styles } from './requests.styles';

/** The title of the approvals. It can take the focus when a card is gone. */
export function ReviewHead({ heading }: { heading?: RefObject<HTMLHeadingElement | null> }) {
  return (
    <>
      <h1 id="review" ref={heading} tabIndex={-1} className={styles.title}>
        Approvals
      </h1>
      <p className={styles.lead}>Approve a design, and it appears under Inspirational.</p>
    </>
  );
}
