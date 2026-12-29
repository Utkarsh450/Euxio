import { Requests } from '@/modules/requests';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Request',
    description:
      'Show a design you made. We look at each one ourselves, and the ones we approve appear under Inspirational.',
    path: '/request',
  });

export default function RequestRoute() {
  return <Requests />;
}
