import { requestsStyles as styles } from './requests.styles';

/** Two cards in the size of the real ones, so nothing jumps when they arrive. */
export function ReviewSkeleton() {
  return (
    <div aria-hidden className={`${styles.reviews} motion-safe:animate-pulse`}>
      {['one', 'two'].map((name) => (
        <div key={name} className={styles.review}>
          <span className={styles.frame} />
          <div className={styles.reviewBody}>
            <span className={`${styles.bar} h-4 w-32`} />
            <span className={`${styles.bar} mt-3 h-3 w-52`} />
            <span className={`${styles.bar} mt-7 mb-4 h-3 w-40`} />
            <div className={styles.decisions}>
              <span className={`${styles.bar} h-11`} />
              <span className={`${styles.bar} h-11`} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
