import type { ComponentPropsWithoutRef } from 'react';

export interface ParticleCountdownProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** When it ends. */
  to: Date;
  onEnd?: () => void;
  /** Some of the grains have this color. */
  accent?: string;
  /** How far the grains fly when a number changes. 0 to 2. */
  burst?: number;
  /** Shows days too. */
  days?: boolean;
  /** What it counts down to, for screen readers. */
  label?: string;
}
