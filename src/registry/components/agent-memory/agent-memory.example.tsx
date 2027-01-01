import { AgentMemory } from '.';

export function Example() {
  return <AgentMemory items={[{ id: 'a', text: 'Hello' }]} onItemsChange={() => {}} />;
}
