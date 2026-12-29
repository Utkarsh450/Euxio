import { FileText, Folder, Image } from 'lucide-react';
import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { TreeTable } from './tree-table.component';
import { treeTableMeta } from './tree-table.meta';
import type { TreeRow } from './tree-table.types';

const file = (name: string, size: string): TreeRow => ({
  id: name,
  name,
  icon: name.endsWith('.png') ? <Image /> : <FileText />,
  cells: [size],
});
const folder = (name: string, size: string, children: TreeRow['children']): TreeRow => ({
  id: name,
  name,
  icon: <Folder />,
  cells: [size],
  ...(children && { children }),
});

const rows = [
  folder('Brand', '14 MB', [
    folder('Logos', '6 MB', [file('mark.png', '2 MB'), file('wordmark.png', '4 MB')]),
    file('Guidelines', '8 MB'),
  ]),
  folder('Archive', '9 MB', 'later'),
  file('Roadmap', '1 MB'),
];
const archive = [file('Plan 2024', '4 MB'), file('Plan 2025', '5 MB')];

export function TreeTableDemo() {
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      name={treeTableMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <TreeTable
        label="Files"
        columns={['Name', 'Size']}
        rows={rows}
        defaultOpen={['Brand']}
        onLoad={async (_row, { signal }) => {
          await fakeRequest(signal, 900);
          if (fails) throw new Error('Could not load.');
          return archive;
        }}
        className="mt-10 max-h-[calc(100%-2.5rem)] self-start @2xl:mt-0 @2xl:max-w-2xl @2xl:self-center"
      />
    </DemoStage>
  );
}
