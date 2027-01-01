import type { ComponentPropsWithRef, ReactNode } from 'react';

export interface TypeLensProps extends Omit<ComponentPropsWithRef<'section'>, 'children'> {
  /** Any design. Give each text a name: `data-type="Headline"`. */
  children: ReactNode;
  /** What the design is called. */
  label: string;
  /** The text that is open at the start. */
  defaultPart?: string;
}
