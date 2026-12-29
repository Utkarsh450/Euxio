import { BookOpen, FileText, MessageSquare, SlidersHorizontal, Wrench } from 'lucide-react';
import { useState } from 'react';
import { ChoiceSetting, DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { AgentContext } from './agent-context.component';
import { agentContextMeta } from './agent-context.meta';
import type { ContextPart } from './agent-context.types';

const first: readonly ContextPart[] = [
  { id: 'rules', label: 'Instructions', tokens: 6_400, icon: <SlidersHorizontal />, fixed: true },
  {
    id: 'tools',
    label: 'Tools',
    note: '14 connected',
    tokens: 21_300,
    icon: <Wrench />,
    fixed: true,
  },
  {
    id: 'chat',
    label: 'Conversation',
    note: '86 messages',
    tokens: 74_800,
    icon: <MessageSquare />,
  },
  { id: 'log', label: 'build.log', tokens: 41_200, icon: <FileText /> },
  { id: 'spec', label: 'Billing spec', note: '18 pages', tokens: 24_600, icon: <BookOpen /> },
];
const limits = [
  { value: '200', label: '200k' },
  { value: '500', label: '500k' },
  { value: '1000', label: '1M' },
] as const;

export function AgentContextDemo() {
  const [parts, setParts] = useState(first);
  const [limit, setLimit] = useState<(typeof limits)[number]['value']>('200');
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      soft
      name={agentContextMeta.name}
      settings={
        <>
          <ChoiceSetting label="Limit" options={limits} value={limit} onChange={setLimit} />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <AgentContext
        title="Release agent"
        parts={parts}
        limit={Number(limit) * 1000}
        onRemove={(id) => setParts((now) => now.filter((part) => part.id !== id))}
        onMakeRoom={async ({ signal }) => {
          await fakeRequest(signal, 1400);
          if (fails) throw new Error('Could not shorten it. Try again.');
          setParts((now) =>
            now.map((part) =>
              part.id === 'chat' ? { ...part, note: 'Summary', tokens: 5_200 } : part,
            ),
          );
        }}
      />
    </DemoStage>
  );
}
