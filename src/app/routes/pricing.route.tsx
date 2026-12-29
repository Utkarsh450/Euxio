import { Link } from 'react-router';
import { pageMeta } from '@/shared/lib/page-meta';
import { SimplePage } from '@/shared/ui/simple-page';

export const meta = () =>
  pageMeta({
    title: 'Pricing',
    description: 'What the library costs today, and what you may do with the code.',
    path: '/pricing',
  });

const sections = [
  {
    title: 'What you can do today',
    text: 'Try the first components on this site. You don’t need an account or a card.',
  },
  {
    title: 'What happens at release',
    text: 'You’ll add components to your own project and own the code. We plan to release them under the MIT license, which allows commercial use.',
  },
];

export default function PricingRoute() {
  return (
    <SimplePage title="Free while we build" lead="There’s nothing to buy." sections={sections}>
      <Link
        to="/components"
        className="mt-10 inline-flex min-h-12 hover-lift items-center rounded-full bg-foreground px-7 font-medium text-background"
      >
        Try the components
      </Link>
    </SimplePage>
  );
}
