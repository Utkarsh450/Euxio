import { SavedList } from '@/modules/user/saved';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Saved',
    description: 'The components you saved.',
    path: '/saved',
    isPrivate: true,
  });

export default function SavedRoute() {
  return <SavedList />;
}
