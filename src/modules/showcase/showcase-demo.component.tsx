import { SafeLoad } from '@/modules/error-reports';
import { demos } from './showcase.demos';
import { showcaseStyles as styles } from './showcase.styles';

/** The card keeps its height, so nothing moves when the demo arrives. */
export function ShowcaseDemo({ slug, name }: { slug: string; name: string }) {
  const Demo = demos[slug];
  if (!Demo) return null;
  return (
    <SafeLoad
      loading={<div aria-hidden data-loading className={styles.demoLoading} />}
      failed={
        <p role="alert" className={styles.demoFailed}>
          {name} didn’t load. Reload the page to try again.
        </p>
      }
    >
      <Demo />
    </SafeLoad>
  );
}
