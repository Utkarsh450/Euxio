import { mount } from './mount';

/** Makes one of our components a Svelte action: `<div use:dock={{ items }}>`. */
export function toAction(Component) {
  return (element, props = {}) => {
    const mounted = mount(Component, element, props);
    return {
      update: (next = {}) => mounted.replace(next),
      destroy: () => mounted.unmount(),
    };
  };
}
