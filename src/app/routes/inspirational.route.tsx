import { Inspirations } from '@/modules/inspirations';
import { pageMeta } from '@/shared/lib/page-meta';

export const meta = () =>
  pageMeta({
    title: 'Inspirational',
    description:
      'Good design in one place: what people sent us, the sites we learn from, and what we built after each.',
    path: '/inspirational',
  });

export default function InspirationalRoute() {
  return <Inspirations />;
}
