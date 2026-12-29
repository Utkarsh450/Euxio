import { Devices } from '@/modules/devices';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Your devices',
    description: 'Where you are logged in.',
    path: '/devices',
    isPrivate: true,
  });

export default function DevicesRoute() {
  return <Devices />;
}
