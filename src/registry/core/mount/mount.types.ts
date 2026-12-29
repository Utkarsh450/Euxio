import type { CSSProperties, ReactNode } from 'react';

type Fixed = string | number | boolean | bigint | symbol | null | undefined;

/** The same value, but an element of the page may stand wherever React content can. */
export type FromPage<Value> = [ReactNode] extends [Value]
  ? Value | Node
  : Value extends (...values: infer Values) => infer Result
    ? [ReactNode] extends [Result]
      ? (...values: Values) => Result | Node
      : Value
    : Value extends Fixed | Node
      ? Value
      : Value extends readonly (infer Item)[]
        ? readonly FromPage<Item>[]
        : Value extends object
          ? { [Key in keyof Value]: FromPage<Value[Key]> }
          : Value;

export type MountProps<Props> = {
  [Key in keyof Props as Key extends 'style' | 'children' ? never : Key]: FromPage<Props[Key]>;
} & {
  /** What the component wraps. Left out, it is what the element already holds. */
  children?: ReactNode | Node;
  /** The same as `className`. */
  class?: string;
  style?: CSSProperties | string;
  [data: `data-${string}`]: string | number | boolean | undefined;
};

export interface Mounted<Props> {
  /** Changes some props and keeps the others. */
  update: (props: Partial<MountProps<Props>>) => void;
  /** Gives it all of its props again. What is left out goes back to its default. */
  replace: (props: MountProps<Props>) => void;
  /** Takes it away and puts back what the element held before. */
  unmount: () => void;
}
