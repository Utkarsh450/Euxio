import type { ComponentPropsWithRef } from 'react';

/** A picture of characters, row by row. A space stays empty. Up to 17 wide and 11 high. */
export type SignPicture = readonly string[];

export interface SeesawSwitchProps extends Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'role' | 'checked' | 'defaultChecked' | 'width'
> {
  /** Leave it out, and the switch keeps it itself. */
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (isOn: boolean) => void;
  /** What it switches, for people who cannot see it. */
  label?: string;
  /** Written on the end that lies down. */
  words?: readonly [off: string, on: string];
  /** The light of each side. Any in CSS except variables. */
  lights?: readonly [off: string, on: string];
  /** What flies from one end to the other, and changes on its way. */
  pictures?: readonly [off: SignPicture, on: SignPicture];
  /** In pixels. Everything else follows from it. */
  width?: number;
}
