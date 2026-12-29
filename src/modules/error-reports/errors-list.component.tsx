import { CircleCheck, CloudOff } from 'lucide-react';
import { useRef } from 'react';
import { CalmState } from '@/shared/ui/calm-state';
import { ErrorRow } from './error-row.component';
import { useErrorList } from './error-reports.hook';
import { errorReportsStyles as styles } from './error-reports.styles';
import type { KnownError } from './error-reports.types';
import { ErrorsHead } from './errors-head.component';

/** Rows in the size of the real ones, so nothing jumps when they arrive. */
export function ErrorsSkeleton() {
  return (
    <div aria-hidden className={`${styles.list} motion-safe:animate-pulse`}>
      {['one', 'two', 'three'].map((name) => (
        <div key={name} className={styles.row}>
          <span className={`${styles.bar} mt-1 h-4 w-3/5`} />
          <span className={`${styles.bar} mt-3.5 h-3 w-2/5`} />
          <span className={`${styles.bar} mt-5 mb-3 h-3 w-24`} />
        </div>
      ))}
    </div>
  );
}

/** Only admins see this. Our server checks it again for everything it does. */
export function ErrorsList() {
  const { errors, next, failed, message, isLoadingMore, more, fix, retry } = useErrorList();
  const heading = useRef<HTMLHeadingElement>(null);

  async function remove(error: KnownError) {
    // The pressed button is gone then, so the keyboard goes on from the top.
    if (await fix(error)) heading.current?.focus();
  }

  return (
    <section aria-labelledby="errors" aria-busy={!errors && !failed}>
      <ErrorsHead heading={heading} />
      <output className={styles.message}>{message}</output>
      {!errors && !failed && <ErrorsSkeleton />}
      {failed && (
        <CalmState
          Icon={CloudOff}
          title="The errors didn’t load"
          text="Check your connection."
          onRetry={() => void retry()}
        />
      )}
      {errors?.length === 0 && (
        <CalmState
          Icon={CircleCheck}
          title="Nothing is broken"
          text="New problems appear here by themselves."
        />
      )}
      {errors && errors.length > 0 && (
        <ul className={styles.list}>
          {errors.map((error) => (
            <ErrorRow key={error.id} error={error} onFix={async () => remove(error)} />
          ))}
        </ul>
      )}
      {next && (
        <button
          type="button"
          disabled={isLoadingMore}
          onClick={() => void more()}
          className={`${styles.button} ${styles.more}`}
        >
          {isLoadingMore ? 'Loading…' : 'Show more'}
        </button>
      )}
    </section>
  );
}
