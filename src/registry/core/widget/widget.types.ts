import type { ComponentPropsWithRef } from 'react';

/** Widgets keep their own colors on every page, like the ones on a phone. */
export type WidgetTone = 'ink' | 'graphite' | 'paper';

export type WidgetAccent =
  | 'orange'
  | 'green'
  | 'blue'
  | 'red'
  | 'purple'
  | 'yellow'
  | 'cyan'
  | 'lime';

export interface WidgetBaseProps extends Omit<
  ComponentPropsWithRef<'article'>,
  'children' | 'title' | 'onToggle' | 'onChange'
> {
  /** Black, dark gray or white. */
  tone?: WidgetTone;
}
