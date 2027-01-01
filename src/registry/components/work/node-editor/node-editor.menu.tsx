import { useEffect, useRef } from 'react';
import { useDismiss } from '@/registry/core/dismiss';
import type { Spot } from './node-editor.graph';
import { nodeEditorStyles as styles } from './node-editor.styles';
import type { EditorKind } from './node-editor.types';

interface AddMenuProps {
  at: Spot;
  kinds: readonly EditorKind[];
  onAdd: (kind: EditorKind) => void;
  onClose: () => void;
}

/** The cards you can add, right where you need one. */
export function AddMenu({ at, kinds, onAdd, onClose }: AddMenuProps) {
  const root = useRef<HTMLFieldSetElement>(null);
  useDismiss(true, root, onClose);
  useEffect(() => {
    root.current?.querySelector('button')?.focus({ preventScroll: true });
  }, []);
  return (
    <fieldset
      ref={root}
      aria-label="Add a card"
      style={{
        // Never over the edge of the board.
        left: `clamp(8px, ${at.x - 12}px, calc(100% - 200px))`,
        top: `clamp(8px, ${at.y - 20}px, calc(100% - ${kinds.length * 44 + 20}px))`,
      }}
      className={styles.menu}
    >
      {kinds.map((kind) => (
        <button
          key={kind.title}
          type="button"
          onClick={() => onAdd(kind)}
          className={styles.choice}
        >
          <span aria-hidden style={{ backgroundColor: kind.color }} className={styles.choiceIcon}>
            {kind.icon}
          </span>
          <span className="truncate">{kind.title}</span>
        </button>
      ))}
    </fieldset>
  );
}
