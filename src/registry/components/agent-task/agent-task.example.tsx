import { AgentTask } from '.';

export function Example() {
  return (
    <AgentTask
      title="Launch"
      agents={[]}
      subtasks={[{ id: 'a', label: 'Read', status: 'queued' }]}
    />
  );
}
