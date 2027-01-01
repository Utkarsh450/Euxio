import type { ComponentPropsWithoutRef } from 'react';
import type { ShaderColors } from '@/registry/core/shader';

export type SwarmShape = 'planet' | 'heart' | 'helix' | 'knot' | 'wave' | 'star';

export interface ShapeSwarmProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  shape: SwarmShape;
  /** What it shows, for people who cannot see it. Leave it out when it is only decoration. */
  label?: string;
  /** From one side of the shape to the other. */
  colors?: ShaderColors;
  /** How many grains there are, up to 20,000. */
  count?: number;
  /** How large a grain is. 1 is normal. */
  grain?: number;
}
