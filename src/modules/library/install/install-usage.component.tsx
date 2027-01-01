import { useEffect, useState } from 'react';
import { frameworkUsage, type Framework, type Usable } from '@/modules/library/frameworks';
import { CodeBlock } from '@/shared/ui/code-block';
import { installGuideStyles as styles } from './install-guide.styles';
import { loadUsable } from './install.source';

/** A real example for the chosen component. Without it, the folder still says where to look. */
export function InstallUsage({ slug, framework }: { slug: string; framework: Framework }) {
  const [usable, setUsable] = useState<Usable | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const request = new AbortController();
    loadUsable(slug, request.signal).then(setUsable, () => {
      if (!request.signal.aborted) setFailed(true);
    });
    return () => request.abort();
  }, [slug]);

  if (usable) {
    return (
      <div className={styles.usage}>
        <CodeBlock label="Example" code={frameworkUsage(slug, usable, framework)} />
      </div>
    );
  }
  if (!failed) return <div aria-hidden className={styles.waiting} />;
  return (
    <p className={styles.text}>
      The example didn’t load. The component is in{' '}
      <code className={styles.inline}>{`components/${slug}`}</code>.
    </p>
  );
}
