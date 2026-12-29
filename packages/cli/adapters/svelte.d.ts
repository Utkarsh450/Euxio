import type { ComponentType } from 'react';
import type { MountProps } from './mount';

/** Makes one of our components a Svelte action: `<div use:dock={{ items }}>`. */
export declare function toAction<Props extends object>(
  Component: ComponentType<Props>,
): (
  element: HTMLElement,
  props?: MountProps<Props>,
) => { update: (props?: MountProps<Props>) => void; destroy: () => void };
