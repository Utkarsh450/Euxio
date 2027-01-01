import { useReducedMotion } from 'motion/react';
import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent,
} from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { playSound } from '@/registry/core/sound';
import { createBoard, type Draft } from './node-editor.engine';
import { connect, inputNear, newCard, without, type Spot } from './node-editor.graph';
import type { EditorKind, EditorNode, NodeEditorProps } from './node-editor.types';

type Options = Pick<NodeEditorProps, 'nodes' | 'links'> & {
  onNodesChange: NodeEditorProps['onNodesChange'] | undefined;
  onLinksChange: NodeEditorProps['onLinksChange'] | undefined;
  snap: number;
  canAdd: boolean;
};

/** The list of cards to add: where it opens, and the wire that waits for its card. */
interface Menu {
  /** On the element, in pixels. */
  at: Spot;
  /** On the board. */
  spot: Spot;
  from: { node: string; port: string } | null;
}

/** What is held. Moves of a card reach the board too, and it must not go along. */
interface Grip {
  on: 'board' | 'card' | 'port';
  x: number;
  y: number;
  moved: boolean;
  time: number;
  /** Pixels a second, smoothed, for the push that it gets when it is let go. */
  speed: Spot;
}

const arrows: Readonly<Record<string, readonly [number, number]>> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function useNodeEditor(options: Options) {
  const { nodes, links, onNodesChange, onLinksChange, snap, canAdd } = options;
  const still = useReducedMotion() ?? false;
  const board = useRef<HTMLDivElement>(null);
  const space = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof createBoard>>(null);
  const grip = useRef<Grip | null>(null);
  /** Until someone moves the board, it keeps everything in sight. */
  const touched = useRef(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [lifted, setLifted] = useState<string | null>(null);
  const [menu, setMenu] = useState<Menu | null>(null);
  /** The wire under the pointer. */
  const [near, setNear] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (!board.current || !space.current) return undefined;
    const made = createBoard(board.current, space.current, still);
    engine.current = made;
    return () => {
      made.destroy();
      engine.current = null;
    };
  }, [still]);
  useLayoutEffect(() => engine.current?.show({ nodes, links, draft, lifted }));
  useEffect(() => {
    const element = board.current;
    if (!element) return undefined;
    const sizes = new ResizeObserver(() => {
      if (!touched.current) engine.current?.fit(false);
      // Before this, nothing had its place.
      if (space.current) space.current.style.visibility = 'visible';
    });
    sizes.observe(element);
    return () => sizes.disconnect();
  }, []);

  const placeOf = (event: { clientX: number; clientY: number }): Spot => {
    const box = board.current?.getBoundingClientRect();
    const scale = (board.current?.offsetWidth ?? 1) / (box?.width || 1);
    return {
      x: (event.clientX - (box?.left ?? 0)) * scale,
      y: (event.clientY - (box?.top ?? 0)) * scale,
    };
  };
  const onBoard = (place: Spot): Spot => {
    const { x, y, zoom } = engine.current?.view ?? { x: 0, y: 0, zoom: 1 };
    return { x: (place.x - x) / zoom, y: (place.y - y) / zoom };
  };
  const hold = (on: Grip['on'], spot: Spot) => {
    grip.current = { on, ...spot, moved: false, time: 0, speed: { x: 0, y: 0 } };
  };

  // A pinch on a trackpad arrives as a wheel with Ctrl. The plain wheel still scrolls the page.
  const onWheel = useEffectEvent((event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    touched.current = true;
    engine.current?.zoom(Math.exp(-event.deltaY * 0.01), placeOf(event), false);
  });
  useEffect(() => {
    const element = board.current;
    const wheel = (event: WheelEvent) => onWheel(event);
    element?.addEventListener('wheel', wheel, { passive: false });
    return () => element?.removeEventListener('wheel', wheel);
  }, []);
  const isPulling = draft !== null;
  useEffect(() => {
    if (!isPulling) return undefined;
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setDraft(null);
    };
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [isPulling]);

  const stop = (value: number) => Math.round(value / snap) * snap;
  const place = (id: string, spot: Spot) =>
    onNodesChange?.(
      nodes.map((node) => (node.id === id ? { ...node, x: stop(spot.x), y: stop(spot.y) } : node)),
    );
  const plug = (from: { node: string; port: string }, to: { node: string; port: string }) => {
    const wire = { from: from.node, fromPort: from.port, to: to.node, toPort: to.port };
    const next = connect(links, wire);
    if (next !== links) {
      playSound('on');
      onLinksChange?.(next);
    }
    setDraft(null);
  };

  return {
    board,
    space,
    draft,
    lifted,
    menu,
    near,
    setNear,
    closeMenu: () => {
      setMenu(null);
      setDraft(null);
    },
    fit: () => {
      touched.current = false;
      engine.current?.fit(true);
    },
    zoom: (by: number) => {
      touched.current = true;
      const middle = {
        x: (board.current?.clientWidth ?? 0) / 2,
        y: (board.current?.clientHeight ?? 0) / 2,
      };
      engine.current?.zoom(by, middle, true);
    },
    /** Opens the list in the middle, for the button and the keyboard. */
    openMenu: () => {
      const at = {
        x: (board.current?.clientWidth ?? 0) / 2,
        y: (board.current?.clientHeight ?? 0) / 2,
      };
      setMenu({ at, spot: onBoard(at), from: null });
    },
    add: (kind: EditorKind) => {
      if (!menu) return;
      const card = newCard(kind, nodes, menu.spot, menu.from !== null);
      const input = card.inputs?.[0];
      playSound('pop');
      touched.current = true;
      onNodesChange?.([...nodes, card]);
      if (menu.from && input) plug(menu.from, { node: card.id, port: input.id });
      setMenu(null);
      setDraft(null);
    },

    /** Drags the board itself. Let go in a move, it slides on. */
    boardGrip: {
      onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
        if (event.button !== 0 || event.target !== event.currentTarget) return;
        setDraft(null);
        setMenu(null);
        capturePointer(event.currentTarget, event.pointerId);
        engine.current?.pan(0, 0);
        hold('board', placeOf(event));
      },
      onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
        const from = grip.current;
        if (from?.on !== 'board') return;
        const to = placeOf(event);
        const [x, y] = [to.x - from.x, to.y - from.y];
        touched.current = true;
        engine.current?.pan(x, y);
        const seconds = Math.max(0.004, (event.timeStamp - from.time) / 1000);
        if (from.time > 0) {
          from.speed = {
            x: from.speed.x * 0.6 + (x / seconds) * 0.4,
            y: from.speed.y * 0.6 + (y / seconds) * 0.4,
          };
        }
        Object.assign(from, to, { moved: true, time: event.timeStamp });
      },
      onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
        const from = grip.current;
        if (from?.on !== 'board') return;
        // Held still at the end, it stays.
        if (event.timeStamp - from.time < 60) engine.current?.fling(from.speed.x, from.speed.y);
        grip.current = null;
      },
      onPointerCancel: () => {
        if (grip.current?.on === 'board') grip.current = null;
      },
      onDoubleClick: (event: ReactMouseEvent<HTMLDivElement>) => {
        if (!canAdd || event.target !== event.currentTarget) return;
        const at = placeOf(event);
        setMenu({ at, spot: onBoard(at), from: null });
      },
    },

    /** Drags a card, or moves it with the arrow keys. */
    nodeGrip: (node: EditorNode) =>
      onNodesChange && {
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
          if (event.button !== 0) return;
          capturePointer(event.currentTarget, event.pointerId);
          const spot = onBoard(placeOf(event));
          hold('card', { x: spot.x - node.x, y: spot.y - node.y });
          setLifted(node.id);
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
          const from = grip.current;
          if (from?.on !== 'card' || lifted !== node.id) return;
          touched.current = true;
          const spot = onBoard(placeOf(event));
          place(node.id, { x: spot.x - from.x, y: spot.y - from.y });
          from.moved = true;
        },
        onPointerUp: () => {
          if (grip.current?.moved) playSound('drop');
          grip.current = null;
          setLifted(null);
        },
        onPointerCancel: () => {
          grip.current = null;
          setLifted(null);
        },
        onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
          const way = arrows[event.key];
          if (way) {
            event.preventDefault();
            const step = Math.max(snap, event.shiftKey ? 40 : 10);
            place(node.id, { x: node.x + way[0] * step, y: node.y + way[1] * step });
          } else if (event.key === 'Delete' || event.key === 'Backspace') {
            event.preventDefault();
            playSound('remove');
            onLinksChange?.(without(node.id, links));
            onNodesChange(nodes.filter(({ id }) => id !== node.id));
          }
        },
      },

    /** Pulls a wire out of an output, or starts one with a press that the next input ends. */
    outputGrip: (node: string, port: string) =>
      onLinksChange && {
        onPointerDown: (event: PointerEvent<HTMLElement>) => {
          if (event.button !== 0) return;
          capturePointer(event.currentTarget, event.pointerId);
          hold('port', placeOf(event));
        },
        onPointerMove: (event: PointerEvent<HTMLElement>) => {
          const from = grip.current;
          if (from?.on !== 'port') return;
          const spot = placeOf(event);
          if (!from.moved && Math.hypot(spot.x - from.x, spot.y - from.y) < 5) return;
          from.moved = true;
          const end = onBoard(spot);
          const reach = 34 / (engine.current?.view.zoom ?? 1);
          const target = inputNear(nodes, links, node, end, reach);
          const isNew =
            target?.node !== draft?.target?.node || target?.port !== draft?.target?.port;
          if (target && isNew) playSound('tick');
          setDraft({ node, port, end, target });
        },
        onPointerUp: (event: PointerEvent<HTMLElement>) => {
          if (!grip.current?.moved || !draft) return;
          const at = placeOf(event);
          const source = nodes.find(({ id }) => id === node);
          const spot = onBoard(at);
          // Dropped close to its own card, it was a change of mind.
          const isFree = source && Math.abs(spot.x - source.x - 196) > 60;
          if (draft.target) plug({ node, port }, draft.target);
          else if (canAdd && isFree) setMenu({ at, spot, from: { node, port } });
          else {
            playSound('off');
            setDraft(null);
          }
        },
        onPointerCancel: () => {
          grip.current = null;
          setDraft(null);
        },
        onClick: () => {
          const wasDrag = grip.current?.moved ?? false;
          grip.current = null;
          if (wasDrag) return;
          const isSame = draft?.node === node && draft.port === port;
          setDraft(isSame ? null : { node, port, end: null, target: null });
        },
      },
    /** Ends a wire that was started with a press. */
    endAt: (node: string, port: string) => {
      if (draft) plug(draft, { node, port });
    },
    cut: (id: string) => {
      playSound('remove');
      setNear(null);
      onLinksChange?.(links.filter((link) => link.id !== id));
    },
  };
}
