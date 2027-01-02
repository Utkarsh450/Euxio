import { Copy, Link, Lock, MessageSquare, Pipette, Ruler, Share, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { DialMenu } from './dial-menu.component';
import { dialMenuMeta } from './dial-menu.meta';

const all = [
  { id: 'copy', label: 'Duplicate', note: 'Ctrl D', icon: <Copy aria-hidden /> },
  { id: 'link', label: 'Copy link', note: 'Ctrl L', icon: <Link aria-hidden /> },
  { id: 'measure', label: 'Measure', note: 'M', icon: <Ruler aria-hidden /> },
  { id: 'color', label: 'Pick color', note: 'I', icon: <Pipette aria-hidden /> },
  { id: 'lock', label: 'Lock', note: 'Ctrl K', icon: <Lock aria-hidden /> },
  { id: 'share', label: 'Share', note: 'Ctrl S', icon: <Share aria-hidden /> },
  { id: 'comment', label: 'Comment', note: 'C', icon: <MessageSquare aria-hidden /> },
  { id: 'delete', label: 'Delete', note: 'Del', icon: <Trash2 aria-hidden /> },
];

export function DialMenuDemo() {
  const [count, setCount] = useState(8);
  const [size, setSize] = useState(300);
  return (
    <DemoStage
      name={dialMenuMeta.name}
      settings={
        <>
          <RangeSetting
            label="Actions"
            min={4}
            max={8}
            step={1}
            value={count}
            onChange={setCount}
          />
          <RangeSetting
            label="Size"
            min={240}
            max={340}
            step={10}
            unit=" px"
            value={size}
            onChange={setSize}
          />
        </>
      }
    >
      <DialMenu
        key={count}
        items={all.slice(0, count)}
        size={size}
        label="Layer actions"
        onSelect={() => undefined}
      />
    </DemoStage>
  );
}
