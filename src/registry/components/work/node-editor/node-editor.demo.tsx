import {
  BellRing,
  Clock3,
  Mail,
  PackageSearch,
  ShoppingBag,
  Sparkles,
  Split,
  Truck,
} from 'lucide-react';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { DemoStage, SwitchSetting } from '@/registry/demo-kit';
import { hues } from '@/registry/core/hues';
import { NodeEditor } from './node-editor.component';
import { nodeEditorMeta } from './node-editor.meta';
import type { EditorKind, EditorLink, EditorNode } from './node-editor.types';

const first: readonly EditorNode[] = [
  {
    id: 'order',
    title: 'New order',
    note: 'From the shop',
    icon: <ShoppingBag />,
    color: hues.blue,
    x: 0,
    y: 96,
    outputs: [{ id: 'order', label: 'Order' }],
  },
  {
    id: 'stock',
    title: 'In stock?',
    note: 'Looks in the store',
    icon: <Split />,
    color: hues.orange,
    x: 264,
    y: 72,
    inputs: [{ id: 'item', label: 'Item' }],
    outputs: [
      { id: 'yes', label: 'Yes' },
      { id: 'no', label: 'No' },
    ],
  },
  {
    id: 'ship',
    title: 'Ship it',
    note: 'Prints the label',
    icon: <Truck />,
    color: hues.green,
    x: 540,
    y: 0,
    inputs: [{ id: 'parcel', label: 'Parcel' }],
    outputs: [{ id: 'code', label: 'Code' }],
  },
  {
    id: 'buy',
    title: 'Ask supplier',
    note: 'Two days',
    icon: <PackageSearch />,
    color: hues.pink,
    x: 540,
    y: 176,
    inputs: [{ id: 'item', label: 'Item' }],
    outputs: [{ id: 'date', label: 'Date' }],
  },
  {
    id: 'mail',
    title: 'Write customer',
    note: 'One short email',
    icon: <Mail />,
    color: hues.teal,
    x: 804,
    y: 72,
    inputs: [
      { id: 'code', label: 'Code' },
      { id: 'date', label: 'Date' },
    ],
  },
];
/** On a phone they stand below each other, so they can be read. */
const onPhone: Readonly<Record<string, { x: number; y: number }>> = {
  order: { x: 0, y: 0 },
  stock: { x: 124, y: 120 },
  ship: { x: 0, y: 264 },
  buy: { x: 124, y: 384 },
  mail: { x: 0, y: 504 },
};
const narrow = '(max-width: 640px)';
function onNarrow(changed: () => void) {
  const media = window.matchMedia(narrow);
  media.addEventListener('change', changed);
  return () => media.removeEventListener('change', changed);
}

/** What you can add to the flow. */
const kinds: readonly EditorKind[] = [
  {
    title: 'Wait',
    note: 'One day',
    icon: <Clock3 />,
    color: '#85858f',
    inputs: [{ id: 'in', label: 'Start' }],
    outputs: [{ id: 'out', label: 'After' }],
  },
  {
    title: 'Ask the agent',
    note: 'Writes a draft',
    icon: <Sparkles />,
    color: '#7a5cf0',
    inputs: [{ id: 'in', label: 'Facts' }],
    outputs: [{ id: 'out', label: 'Text' }],
  },
  {
    title: 'Tell the team',
    note: 'In the channel',
    icon: <BellRing />,
    color: hues.amber,
    inputs: [{ id: 'in', label: 'Text' }],
  },
];

const wire = (from: string, fromPort: string, to: string, toPort: string): EditorLink => ({
  id: `${from}.${fromPort}-${to}.${toPort}`,
  from,
  fromPort,
  to,
  toPort,
});
const wired = [
  wire('order', 'order', 'stock', 'item'),
  wire('stock', 'yes', 'ship', 'parcel'),
  wire('stock', 'no', 'buy', 'item'),
  wire('ship', 'code', 'mail', 'code'),
];

function atRest(node: EditorNode): EditorNode {
  const card = { ...node };
  delete card.state;
  return card;
}

/** How many wires lead to each card. It runs in that order. */
function depths(nodes: readonly EditorNode[], links: readonly EditorLink[]) {
  const depth = new Map(nodes.map(({ id }) => [id, 0]));
  for (let round = 0; round < nodes.length; round += 1) {
    for (const { from, to } of links) {
      depth.set(to, Math.max(depth.get(to) ?? 0, (depth.get(from) ?? 0) + 1));
    }
  }
  return depth;
}

export function NodeEditorDemo() {
  const isNarrow = useSyncExternalStore(
    onNarrow,
    () => window.matchMedia(narrow).matches,
    () => false,
  );
  const [moved, setNodes] = useState<readonly EditorNode[] | null>(null);
  const nodes =
    moved ?? (isNarrow ? first.map((node) => ({ ...node, ...onPhone[node.id] })) : first);
  const [links, setLinks] = useState<readonly EditorLink[]>(wired);
  const [snaps, setSnaps] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(0);
  const depth = depths(nodes, links);
  const last = Math.max(0, ...depth.values());

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => {
      if (step > last) setPlaying(false);
      else setStep(step + 1);
    }, 1100);
    return () => clearTimeout(timer);
  }, [playing, step, last]);

  const stateOf = (id: string) => {
    const at = depth.get(id) ?? 0;
    if (step === 0 && !playing) return {};
    if (at < step) return { state: 'done' as const };
    return at === step && playing ? { state: 'running' as const } : {};
  };
  return (
    <DemoStage
      fill
      name={nodeEditorMeta.name}
      playing={playing}
      onPlayingChange={(next) => {
        if (next) setStep(0);
        setPlaying(next);
      }}
      settings={<SwitchSetting label="Snap to grid" checked={snaps} onChange={setSnaps} />}
    >
      <NodeEditor
        label="Order flow"
        nodes={nodes.map((node) => ({ ...node, ...stateOf(node.id) }))}
        links={links.map((link) => ({
          ...link,
          flowing: playing && depth.get(link.from) === step - 1,
        }))}
        // What runs right now is not a part of the flow.
        onNodesChange={(next) => setNodes(next.map(atRest))}
        onLinksChange={(next) => setLinks(next.map((link) => ({ ...link, flowing: false })))}
        kinds={kinds}
        snap={snaps ? 22 : 1}
      />
    </DemoStage>
  );
}
