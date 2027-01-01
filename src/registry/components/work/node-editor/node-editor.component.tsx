import { Maximize, Minus, Plus, SquarePlus, X } from 'lucide-react';
import type { PointerEvent } from 'react';
import { cn } from '@/registry/core/utils';
import { canLink } from './node-editor.graph';
import { useNodeEditor } from './node-editor.hook';
import { AddMenu } from './node-editor.menu';
import { NodeCard } from './node-editor.node';
import { nodeEditorStyles as styles } from './node-editor.styles';
import type { NodeEditorProps } from './node-editor.types';

const dots =
  'radial-gradient(circle, color-mix(in srgb, currentColor 16%, transparent) 1px, transparent 1.2px)';

/** A board for flows that feels like one of wood and cord. All of it works with keys too. */
export function NodeEditor({
  label,
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  kinds = [],
  snap = 1,
  className,
  ...props
}: NodeEditorProps) {
  const canAdd = kinds.length > 0 && onNodesChange !== undefined;
  const editor = useNodeEditor({
    nodes,
    links,
    onNodesChange,
    onLinksChange,
    snap: Math.max(1, snap),
    canAdd,
  });
  const { draft, menu, near } = editor;
  const titles = new Map(nodes.map(({ id, title }) => [id, title]));
  // A link to a card that is not there has nowhere to go.
  const wires = links.filter(({ from, to }) => titles.has(from) && titles.has(to));
  // With a mouse the cut button comes when you are at the wire.
  const nearBy = (id: string) => ({
    onPointerEnter: () => editor.setNear(id),
    // A finger leaves at once. Its wire stays chosen until another one is.
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType === 'mouse') editor.setNear(null);
    },
  });

  return (
    <section {...props} aria-label={label} className={cn(styles.root, className)}>
      <div
        ref={editor.board}
        {...editor.boardGrip}
        style={{ backgroundImage: dots }}
        className={styles.board}
      >
        <div ref={editor.space} className={styles.space}>
          <svg aria-hidden className={styles.wires}>
            {wires.map(({ id, flowing = false }) => (
              <g
                key={id}
                data-wire={id}
                data-near={near === id}
                data-flowing={flowing}
                strokeLinecap="round"
                className="group/wire"
              >
                <path strokeWidth={2} className={styles.wire} />
                {onLinksChange && <path strokeWidth={20} {...nearBy(id)} className={styles.hit} />}
                <g data-lights={id} className={styles.lights}>
                  <circle r={3.6} />
                  <circle r={3.6} />
                  <circle r={3.6} />
                </g>
              </g>
            ))}
            <path data-loose="" strokeWidth={2.5} strokeLinecap="round" className={styles.draft} />
          </svg>
          <ol>
            {nodes.map((node) => (
              <NodeCard
                key={node.id}
                node={node}
                editor={editor}
                canTake={draft !== null && canLink(draft.node, node.id, links)}
                isUsed={(side, port) =>
                  links.some((link) =>
                    side === 'inputs'
                      ? link.to === node.id && link.toPort === port
                      : link.from === node.id && link.fromPort === port,
                  )
                }
              />
            ))}
          </ol>
          {onLinksChange &&
            wires.map(({ id, from, to }) => (
              <div key={id} data-cut={id} className="absolute top-0 left-0">
                <button
                  type="button"
                  aria-label={`Disconnect ${titles.get(from)} from ${titles.get(to)}`}
                  data-near={near === id}
                  {...nearBy(id)}
                  onClick={() => editor.cut(id)}
                  className={styles.cut}
                >
                  <X aria-hidden />
                </button>
              </div>
            ))}
        </div>
      </div>
      {draft?.end === null && (
        <output className={styles.hint}>Choose where it goes, or press Escape</output>
      )}
      {menu && <AddMenu at={menu.at} kinds={kinds} onAdd={editor.add} onClose={editor.closeMenu} />}
      <div className={styles.tools}>
        {canAdd && (
          <button
            type="button"
            aria-label="Add a card"
            onClick={editor.openMenu}
            className={styles.tool}
          >
            <SquarePlus aria-hidden />
          </button>
        )}
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => editor.zoom(1 / 1.3)}
          className={styles.tool}
        >
          <Minus aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => editor.zoom(1.3)}
          className={styles.tool}
        >
          <Plus aria-hidden />
        </button>
        <button type="button" aria-label="Show all" onClick={editor.fit} className={styles.tool}>
          <Maximize aria-hidden />
        </button>
      </div>
    </section>
  );
}
