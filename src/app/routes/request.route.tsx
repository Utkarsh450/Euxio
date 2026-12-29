import { Requests } from '@/modules/requests';
import { takesDesigns } from '@/shared/config/design-uploads';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Request',
    description:
      'Show a design you made. We look at each one ourselves, and the ones we approve appear under Inspirational.',
    path: '/request',
    // Nobody should find it in a search while it is closed.
    isPrivate: !takesDesigns,
  });

export default function RequestRoute() {
  return <Requests />;
}
