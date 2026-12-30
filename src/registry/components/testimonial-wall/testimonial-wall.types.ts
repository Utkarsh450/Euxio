import type { ComponentPropsWithoutRef } from 'react';

export interface Testimonial {
  id: string;
  words: string;
  name: string;
  /** Their job, or where they wrote it. */
  about?: string;
  /** Address of their picture. Without one, their first letter shows. */
  picture?: string;
}

export interface TestimonialWallProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children'
> {
  testimonials: readonly Testimonial[];
  /** Pixels in a second. */
  speed?: number;
  paused?: boolean;
}
