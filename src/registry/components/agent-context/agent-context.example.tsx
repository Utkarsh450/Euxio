import { AgentContext } from '.';

export function Example() {
  return (
    <AgentContext title="Agent" parts={[{ id: 'a', label: 'Chat', tokens: 900 }]} limit={1000} />
  );
}
