import { lazy, Suspense } from 'react';
import { useInspirationsStore } from './inspirations.store';

/** Only admins ever load it. */
const DesignEditor = lazy(async () => {
  const { DesignEditor: Editor } = await import('./design-editor.component');
  return { default: Editor };
});

/** The window belongs to the page and not to a card, which cuts off what is larger than itself. */
export function DesignEditorSlot() {
  const editing = useInspirationsStore((state) => state.editing);
  const setEditing = useInspirationsStore((state) => state.setEditing);
  if (!editing) return null;
  return (
    <Suspense>
      <DesignEditor key={editing.slug} design={editing} onClose={() => setEditing(null)} />
    </Suspense>
  );
}
