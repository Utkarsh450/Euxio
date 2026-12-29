import type { ComponentPropsWithoutRef } from 'react';

export interface ZipperRevealProps extends ComponentPropsWithoutRef<'div'> {
  /** The fabric. Any color CSS knows except variables. */
  color?: string;
  /** The teeth and the pull. */
  metal?: string;
  /** What the pull is called for screen readers. */
  label?: string;
  /** Tells when it is fully open, and when it is closed again. */
  onOpenChange?: (open: boolean) => void;
}
