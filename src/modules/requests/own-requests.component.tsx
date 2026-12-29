import { CloudOff } from 'lucide-react';
import { CalmState } from '@/shared/ui/calm-state';
import type { useOwnRequests } from './own-requests.hook';
import { ShareDesign } from './share-design.component';
import { requestsStyles as styles } from './requests.styles';

const states = {
  pending: 'We’re looking at it',
  approved: 'On the website',
  declined: 'Not this time',
} as const;

/** What a person asked for, and what became of it. */
export function OwnRequests({ requests, failed, retry }: ReturnType<typeof useOwnRequests>) {
  if (requests?.length === 0 && !failed) return null;
  return (
    <section
      aria-labelledby="own-requests"
      aria-busy={!requests && !failed}
      className={styles.section}
    >
      <h2 id="own-requests" className={styles.heading}>
        Your requests
      </h2>
      {failed && (
        <CalmState
          Icon={CloudOff}
          title="Your requests didn’t load"
          text="Nothing is lost. Check your connection."
          onRetry={retry}
        />
      )}
      {!failed && (
        <ul className={styles.rows}>
          {!requests && (
            <li aria-hidden className={`${styles.row} motion-safe:animate-pulse`}>
              <span className={`${styles.bar} h-4 w-36`} />
              <span className={`${styles.bar} h-6 w-28`} />
            </li>
          )}
          {requests?.map(({ slug, title, status, reason }) => (
            <li key={slug} className={styles.row}>
              <div className="min-w-0 grow">
                <p className="truncate font-medium">{title}</p>
                {reason && <p className={styles.reason}>{reason}</p>}
                {status === 'approved' && <ShareDesign slug={slug} title={title} />}
              </div>
              <span data-status={status} className={styles.status}>
                {states[status]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
