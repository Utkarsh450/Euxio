import { featuredLoaders } from '../../src/modules/library/showcase/showcase.demos.featured';
import { components } from './library';

const inGroup = (name: string) => components.filter(({ group }) => group === name).length;

/** Counted from the real list, so a new component does not break old tests. */
export const counts = {
  components: inGroup('components'),
  blocks: inGroup('blocks'),
  widgets: inGroup('widgets'),
  all: components.length,
  /** On the home page. */
  shown: Object.keys(featuredLoaders).length,
};
