import { memo } from 'react';
import { useLazyNear } from '@/shared/lib/use-lazy-near';
import { ShowcaseDemoFrame } from './showcase-demo-frame.component';
import { featuredLoaders } from './showcase.demos.featured';
import { showcaseStyles as styles } from './showcase.styles';

interface ShowcaseFeaturedDemoProps {
  slug: keyof typeof featuredLoaders;
  name: string;
}

/**
 * A demo on the home page. Its code is downloaded when the card comes close to the screen, so
 * opening the page stays light. Kept with `memo` for the same reason as `ShowcaseDemo`.
 */
export const ShowcaseFeaturedDemo = memo(function ShowcaseFeaturedDemo({
  slug,
  name,
}: ShowcaseFeaturedDemoProps) {
  const { ref, Part: Demo } = useLazyNear(featuredLoaders[slug]);
  return (
    <div ref={ref} className={styles.demo}>
      <ShowcaseDemoFrame name={name}>
        <Demo />
      </ShowcaseDemoFrame>
    </div>
  );
});
