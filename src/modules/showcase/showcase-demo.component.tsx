import { Component, Suspense, type ReactNode } from 'react';
import { reportError } from '@/modules/error-reports';
import { demos } from './showcase.demos';
import { showcaseStyles as styles } from './showcase.styles';

interface BoundaryProps {
  name: string;
  children: ReactNode;
}

/** Keeps the rest of the page working when one demo fails or cannot be downloaded. */
class DemoBoundary extends Component<BoundaryProps, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    reportError(error);
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <p role="alert" className={styles.demoFailed}>
        {this.props.name} didn’t load. Reload the page to try again.
      </p>
    );
  }
}

/** The card keeps its height, so nothing moves when the demo arrives. */
export function ShowcaseDemo({ slug, name }: { slug: string; name: string }) {
  const Demo = demos[slug];
  if (!Demo) return null;
  return (
    <DemoBoundary name={name}>
      <Suspense fallback={<div aria-hidden data-loading className={styles.demoLoading} />}>
        <Demo />
      </Suspense>
    </DemoBoundary>
  );
}
