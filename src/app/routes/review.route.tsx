import { ReviewPage } from '@/modules/requests';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Approvals',
    description: 'What waits for the admin.',
    path: '/review',
    isPrivate: true,
  });

export default function ReviewRoute() {
  return <ReviewPage />;
}
