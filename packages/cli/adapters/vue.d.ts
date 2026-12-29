import type { ComponentType } from 'react';
import type { DefineComponent } from 'vue';
import type { MountProps } from './mount';

/** Makes one of our components a Vue component. Attributes become props, the slot its content. */
export declare function toVue<Props extends object>(
  Component: ComponentType<Props>,
  name: string,
): DefineComponent<Omit<MountProps<Props>, 'children'>>;
