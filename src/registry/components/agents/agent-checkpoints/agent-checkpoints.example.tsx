import { AgentCheckpoints } from '.';

export function Example() {
  return (
    <AgentCheckpoints
      checkpoints={[{ id: 'a', label: 'Start', time: '10:00' }]}
      currentId="a"
      onRestore={() => {}}
    />
  );
}
