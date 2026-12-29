import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router';
import { pageMeta } from '@/shared/lib/page-meta';
import { SimplePage } from '@/shared/ui/simple-page';

export const meta = () =>
  pageMeta({
    title: 'Introduction',
    description:
      'React components finished to the last state: loading, empty, error, success, keyboard and touch. You own the code.',
    path: '/introduction',
  });

const sections = [
  {
    title: 'What this is',
    text: 'Components and blocks for React that are finished to the last state: loading, empty, error, success, keyboard and touch. You try each one here before you take it.',
  },
  {
    title: 'You own the code',
    text: 'One command copies the source into your project. There is no package to keep up with, so you can rename, restyle or rewrite any part.',
  },
  {
    title: 'It takes on your look',
    text: 'Everything uses your own theme colors and follows light and dark mode. People who ask their device for less motion get calm versions.',
  },
  {
    title: 'Where the ideas come from',
    text: 'We study good interfaces, use them, and build our own version from scratch. The Inspirational page names the sites.',
  },
];

export default function IntroductionRoute() {
  return (
    <SimplePage
      compact
      title="One place for good interfaces"
      lead="So you don’t have to look in ten."
      sections={sections}
    >
      <p className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/components"
          className="inline-flex min-h-11 hover-lift items-center gap-2 rounded-full bg-foreground px-5 text-small font-medium text-background"
        >
          Browse everything <ArrowRight aria-hidden className="size-4" />
        </Link>
        <Link
          to="/installation"
          className="inline-flex min-h-11 items-center rounded-full bg-muted px-5 text-small font-medium"
        >
          Install one
        </Link>
      </p>
    </SimplePage>
  );
}
