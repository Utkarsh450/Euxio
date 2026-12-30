import { FileText, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import { ChoiceSetting, DemoStage, SwitchSetting } from '@/registry/demo-kit';
import { AgentMemory } from './agent-memory.component';
import { agentMemoryMeta } from './agent-memory.meta';
import type { MemoryItem } from './agent-memory.types';

const usual: readonly MemoryItem[] = [
  {
    id: 'reports',
    text: 'Reports go to Ines on Mondays, before 10',
    from: 'Chat · 3 Dec',
    icon: <MessageSquare aria-hidden className="text-[#4d7cdc]" />,
  },
  {
    id: 'currency',
    text: 'Prices are in euros, without cents',
    from: 'Invoice template · 28 Nov',
    icon: <FileText aria-hidden className="text-[#ff7a1a]" />,
  },
  {
    id: 'names',
    text: 'Branches are named after the ticket, like BIL-204',
    from: 'Chat · today',
    icon: <MessageSquare aria-hidden className="text-[#4d7cdc]" />,
    isNew: true,
  },
  {
    id: 'friday',
    text: 'Nothing is released on a Friday',
    from: 'Release notes · 14 Nov',
    icon: <FileText aria-hidden className="text-[#ff7a1a]" />,
  },
];
const lists = {
  usual,
  many: Array.from({ length: 24 }, (_, index) => ({
    id: String(index),
    text: `Customer ${index + 1} wants invoices as ${index % 2 ? 'PDF' : 'XML'}`,
    from: 'CRM',
  })),
  none: [],
} as const;
const names = [
  { value: 'usual', label: 'Usual' },
  { value: 'many', label: '24' },
  { value: 'none', label: 'None' },
] as const;

export function AgentMemoryDemo() {
  const [name, setName] = useState<keyof typeof lists>('usual');
  const [items, setItems] = useState<readonly MemoryItem[]>(usual);
  const [canAdd, setCanAdd] = useState(true);
  return (
    <DemoStage
      soft
      name={agentMemoryMeta.name}
      settings={
        <>
          <ChoiceSetting
            label="Lines"
            options={names}
            value={name}
            onChange={(next) => {
              setName(next);
              setItems(lists[next]);
            }}
          />
          <SwitchSetting label="Add your own" checked={canAdd} onChange={setCanAdd} />
        </>
      }
    >
      <AgentMemory key={name} items={items} onItemsChange={setItems} canAdd={canAdd} />
    </DemoStage>
  );
}
