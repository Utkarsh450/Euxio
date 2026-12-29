import { showcaseItems } from '../../src/modules/showcase/showcase.content';
import { featuredIn } from '../../src/modules/showcase/showcase.featured';

const inGroup = (name: string) => showcaseItems.filter(({ group }) => group === name).length;

/** Counted from the real list, so a new component does not break old tests. */
export const counts = {
  components: inGroup('components'),
  blocks: inGroup('blocks'),
  widgets: inGroup('widgets'),
  all: showcaseItems.length,
  /** On the home page. */
  shown: { components: featuredIn('components').length, blocks: featuredIn('blocks').length },
};
