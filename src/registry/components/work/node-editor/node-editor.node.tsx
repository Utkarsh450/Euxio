import { cn } from '@/registry/core/utils';
import { heightOf, HEAD, ROW, WIDTH, type Side } from './node-editor.graph';
import type { useNodeEditor } from './node-editor.hook';
import { nodeEditorStyles as styles } from './node-editor.styles';
import type { EditorNode, EditorPort } from './node-editor.types';

interface NodeCardProps {
  node: EditorNode;
  editor: ReturnType<typeof useNodeEditor>;
  /** Whether a wire is in a port. */
  isUsed: (side: Side, port: string) => boolean;
  /** A wire was started, and this card can take it. */
  canTake: boolean;
}

const words = { running: 'Running', done: 'Done', failed: 'Failed' } as const;

const top = (row: number) => ({ top: HEAD + row * ROW, height: ROW });

/** One card: its name, and a row for each way in and out. */
export function NodeCard({ node, editor, isUsed, canTake }: NodeCardProps) {
  const { id, title, note, icon, color, inputs = [], outputs = [], state } = node;
  const grip = editor.nodeGrip(node);
  const { draft } = editor;

  const output = (port: EditorPort, row: number) => {
    const pull = editor.outputGrip(id, port.id);
    const isLit = draft?.node === id && draft.port === port.id;
    const inside = (
      <>
        <span
          aria-hidden
          data-lit={isLit}
          data-used={isUsed('outputs', port.id)}
          className={styles.dot}
        />
        <span className="truncate">{port.label}</span>
      </>
    );
    const look = cn('group/port', styles.port, styles.output);
    return pull ? (
      <button
        key={port.id}
        type="button"
        aria-label={`Connect ${port.label} of ${title}`}
        aria-pressed={isLit}
        {...pull}
        style={top(row)}
        className={cn(look, styles.usable, styles.pull)}
      >
        {inside}
      </button>
    ) : (
      <span key={port.id} style={top(row)} className={look}>
        {inside}
      </span>
    );
  };

  const input = (port: EditorPort, row: number) => {
    const isLit = draft?.target?.node === id && draft.target.port === port.id;
    const waits = canTake && draft?.end === null;
    const inside = (
      <>
        <span
          aria-hidden
          data-lit={isLit || waits}
          data-used={isUsed('inputs', port.id)}
          className={styles.dot}
        />
        <span className="truncate">{port.label}</span>
      </>
    );
    const look = cn('group/port', styles.port, styles.input);
    return waits ? (
      <button
        key={port.id}
        type="button"
        aria-label={`To ${port.label} of ${title}`}
        onClick={() => editor.endAt(id, port.id)}
        style={top(row)}
        className={cn(look, styles.usable)}
      >
        {inside}
      </button>
    ) : (
      <span key={port.id} style={top(row)} className={look}>
        {inside}
      </span>
    );
  };

  const head = (
    <>
      <span aria-hidden style={{ backgroundColor: color }} className={styles.icon}>
        {icon}
      </span>
      <span className="min-w-0">
        <span className={styles.title}>{title}</span>
        {note && <span className={styles.note}>{note}</span>}
      </span>
      {state && <span className="sr-only">{`. ${words[state]}`}</span>}
    </>
  );
  return (
    <li
      data-state={state}
      data-lifted={editor.lifted === id}
      data-node={id}
      style={{ width: WIDTH, height: heightOf(node) }}
      className={styles.node}
    >
      <span aria-hidden className={styles.card} />
      {grip ? (
        <button
          type="button"
          aria-roledescription="card you can move with the arrow keys"
          {...grip}
          style={{ height: HEAD }}
          className={cn(styles.head, styles.movable)}
        >
          {head}
        </button>
      ) : (
        <div style={{ height: HEAD }} className={styles.head}>
          {head}
        </div>
      )}
      {inputs.map(input)}
      {outputs.map(output)}
    </li>
  );
}
