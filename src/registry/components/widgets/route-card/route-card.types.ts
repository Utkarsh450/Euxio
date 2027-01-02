import type { ComponentPropsWithRef } from 'react';

/** In meters, in any flat coordinates: x to the east, y to the north. */
export type RoutePoint = readonly [x: number, y: number];

/** One straight piece of the way. */
export interface RouteLeg {
  /** Where it ends. */
  to: RoutePoint;
  street: string;
}

export interface RouteCardProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  start: RoutePoint;
  legs: readonly RouteLeg[];
  /** How far along the way, in meters. It may come once a second: the map moves smoothly between. */
  travelled: number;
  /** The other streets on the map, each as a line. Keep the list stable between renders. */
  streets?: readonly (readonly [RoutePoint, RoutePoint])[];
  minutes: number;
  arrival: string;
  onEnd?: () => void;
  endLabel?: string;
}
