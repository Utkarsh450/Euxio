import { Component, Suspense, type ReactNode } from 'react';
import { reportError } from './error-reports.send';

interface SafeLoadProps {
  children: ReactNode;
  /** Shown while it downloads. */
  loading?: ReactNode;
  /** Shown when it fails. Decorations leave it out, because nobody misses them. */
  failed?: ReactNode;
}

/**
 * For parts that are downloaded later. When one can't be downloaded or breaks, for example in a tab
 * that was open while a new version went live, the rest of the page keeps working.
 */
export class SafeLoad extends Component<SafeLoadProps, { hasFailed: boolean }> {
  override state = { hasFailed: false };

  static getDerivedStateFromError() {
    return { hasFailed: true };
  }

  override componentDidCatch(error: unknown) {
    reportError(error);
  }

  override render() {
    const { children, loading = null, failed = null } = this.props;
    return this.state.hasFailed ? failed : <Suspense fallback={loading}>{children}</Suspense>;
  }
}
