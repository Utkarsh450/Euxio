import { libraryItems } from '@/modules/library/showcase';
import type { Deal } from './deals.types';

/**
 * What you can really get right now. Add a deal here with `from` and `until`,
 * and it appears and disappears by itself. Never list one that isn't true.
 */
export const deals: readonly Deal[] = [
  {
    id: 'free-while-we-build',
    price: '$0',
    priceNote: 'for everything',
    title: 'Free while we build',
    text: 'Every component, block and widget. You don’t need an account or a card.',
    points: [`All ${libraryItems.length} of them`, 'Full source code'],
    picture: '/art/bloom.webp',
    action: { label: 'See pricing', to: '/pricing' },
  },
];
