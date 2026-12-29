import { FileText, Folder, Presentation, Table2 } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, SelectSetting } from '@/registry/demo-kit';
import { CreateMenu } from './create-menu.component';
import { createMenuMeta } from './create-menu.meta';
import type { CreateMenuAlign } from './create-menu.types';

const kinds = [
  { id: 'page', label: 'Page', icon: <FileText /> },
  { id: 'table', label: 'Table', icon: <Table2 /> },
  { id: 'slides', label: 'Slides', icon: <Presentation /> },
  { id: 'folder', label: 'Folder', icon: <Folder /> },
];
const aligns: readonly CreateMenuAlign[] = ['start', 'center', 'end'];

export function CreateMenuDemo() {
  const [align, setAlign] = useState<CreateMenuAlign>('center');
  const [made, setMade] = useState('');
  return (
    <DemoStage
      enlarge="center"
      opensOver
      name={createMenuMeta.name}
      settings={
        <SelectSetting
          label="Lines up with"
          note="Open the menu to see it"
          options={aligns.map((name) => ({ value: name, label: name }))}
          value={align}
          onChange={setAlign}
        />
      }
    >
      <div className="relative flex justify-center">
        <CreateMenu
          align={align}
          items={kinds.map((kind) => ({ ...kind, onSelect: () => setMade(kind.label) }))}
        />
        <output className="absolute top-full pt-3 text-sm whitespace-nowrap text-muted-foreground">
          {made && `${made} created`}
        </output>
      </div>
    </DemoStage>
  );
}
