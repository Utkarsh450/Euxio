import { ErrorsPage } from '@/modules/site/error-reports';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Errors',
    description: 'What went wrong lately.',
    path: '/errors',
    isPrivate: true,
  });

export default function ErrorsRoute() {
  return <ErrorsPage />;
}
