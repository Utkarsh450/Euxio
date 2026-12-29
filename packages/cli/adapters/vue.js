import {
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  ref,
  shallowRef,
  Teleport,
} from 'vue';
import { mount } from './mount';

const contents = { display: 'contents' };

/** Makes one of our components a Vue component. Attributes become props, the slot its content. */
export function toVue(Component, name) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_, { attrs, slots }) {
      const host = ref(null);
      const content = shallowRef(null);
      let mounted;
      const props = () => ({ ...attrs, ...(content.value && { children: content.value }) });

      onMounted(() => {
        if (slots.default) {
          content.value = document.createElement('span');
          content.value.style.display = 'contents';
        }
        mounted = mount(Component, host.value, props());
      });
      onUpdated(() => mounted?.replace(props()));
      onBeforeUnmount(() => mounted?.unmount());

      return () => [
        h('div', { ref: host, style: contents }),
        content.value && h(Teleport, { to: content.value }, slots.default?.()),
      ];
    },
  });
}
