import type { ReactNode } from 'react';
import { SafeLoad } from '@/modules/site/error-reports';
import { showcaseStyles as styles } from './showcase.styles';

/** The card keeps its height, so nothing moves when the demo arrives. */
export function ShowcaseDemoFrame({ name, children }: { name: string; children: ReactNode }) {
  return (
    <SafeLoad
      loading={<div aria-hidden data-loading className={styles.demoLoading} />}
      failed={
        <p role="alert" className={styles.demoFailed}>
          {name} didn’t load. Reload the page to try again.
        </p>
      }
    >
      {children}
    </SafeLoad>
  );
}
