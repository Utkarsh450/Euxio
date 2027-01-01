import { memo } from 'react';
import { ShowcaseDemoFrame } from './showcase-demo-frame.component';
import { demos } from './showcase.demos';

interface ShowcaseDemoProps {
  slug: string;
  name: string;
}

/**
 * Any demo of the library, downloaded at once. Kept with `memo`: a finished page already shows the
 * demo, and drawing it again before its code is there would remove it.
 */
export const ShowcaseDemo = memo(function ShowcaseDemo({ slug, name }: ShowcaseDemoProps) {
  const Demo = demos[slug];
  if (!Demo) return null;
  return (
    <ShowcaseDemoFrame name={name}>
      <Demo />
    </ShowcaseDemoFrame>
  );
});
