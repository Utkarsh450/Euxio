import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { ExpandingSearch } from './expanding-search.component';
import { expandingSearchMeta } from './expanding-search.meta';

const pages = [
  { id: 'billing', label: 'Billing', detail: 'Settings' },
  { id: 'brand', label: 'Brand guidelines', detail: 'Design' },
  { id: 'deploys', label: 'Deploys', detail: 'Engineering' },
  { id: 'design', label: 'Design review', detail: 'Meetings' },
  { id: 'members', label: 'Members', detail: 'Settings' },
  { id: 'roadmap', label: 'Roadmap', detail: 'Product' },
];

export function ExpandingSearchDemo() {
  const [fails, setFails] = useState(false);
  const [opened, setOpened] = useState('');
  return (
    <DemoStage
      enlarge="top"
      opensOver
      name={expandingSearchMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="relative flex w-full justify-center">
        <ExpandingSearch
          label="Search pages"
          placeholder="Try “de”"
          onSearch={async (query, { signal }) => {
            await fakeRequest(signal, 500);
            if (fails) throw new Error('You’re offline.');
            const text = query.toLowerCase();
            return pages.filter(({ label }) => label.toLowerCase().includes(text));
          }}
          onSelect={({ label }) => setOpened(label)}
        />
        <output className="absolute top-full pt-3 text-sm whitespace-nowrap text-muted-foreground">
          {opened && `Opened ${opened}`}
        </output>
      </div>
    </DemoStage>
  );
}
