import { CloudOff, Inbox } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { CalmState } from '@/shared/ui/calm-state';
import { sendDecision } from './requests.api';
import { requestsStyles as styles } from './requests.styles';
import type { WaitingRequest } from './requests.types';
import { ReviewCard } from './review-card.component';
import { ReviewHead } from './review-head.component';
import { ReviewSkeleton } from './review-skeleton.component';
import { useReviewStore } from './review.store';

/** Only admins see this. Our server checks it again for everything it does. */
export function Review() {
  const { waiting, failed, load, remove } = useReviewStore();
  const [message, setMessage] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => void load(), [load]);

  async function decide({ slug, title }: WaitingRequest, reason?: string) {
    try {
      await sendDecision(slug, reason);
      remove(slug);
      setMessage(
        reason === undefined ? `${title} is now under Inspirational.` : `${title} is declined.`,
      );
      // The pressed button is gone, so the keyboard goes on from the list.
      heading.current?.focus();
    } catch {
      setMessage('That didn’t work. Please try again.');
    }
  }

  return (
    <section aria-labelledby="review" aria-busy={!waiting && !failed}>
      <ReviewHead heading={heading} />
      <output className={styles.message}>{message}</output>
      {!waiting && !failed && <ReviewSkeleton />}
      {failed && (
        <CalmState
          Icon={CloudOff}
          title="The requests didn’t load"
          text="Check your connection."
          onRetry={() => void load()}
        />
      )}
      {!failed && waiting?.length === 0 && (
        <CalmState
          Icon={Inbox}
          title="Nothing is waiting"
          text="New requests appear here, oldest first."
        />
      )}
      {!failed && waiting && waiting.length > 0 && (
        <ul className={styles.reviews}>
          {waiting.map((request) => (
            <ReviewCard
              key={request.slug}
              request={request}
              onDecide={async (reason) => decide(request, reason)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
