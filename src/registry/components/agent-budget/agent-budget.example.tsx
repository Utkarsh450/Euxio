import { AgentBudget } from '.';

export function Example() {
  return (
    <AgentBudget
      title="Run"
      lines={[{ id: 'a', label: 'Model', amount: 1 }]}
      limit={5}
      status="running"
    />
  );
}
