import { AdminGate } from '@/modules/account';
import { requestsStyles as styles } from './requests.styles';
import { Review } from './review.component';
import { ReviewHead } from './review-head.component';
import { ReviewSkeleton } from './review-skeleton.component';

export function ReviewPage() {
  return (
    <article className={styles.page}>
      <AdminGate title="Approvals" head={<ReviewHead />} skeleton={<ReviewSkeleton />}>
        <Review />
      </AdminGate>
    </article>
  );
}
