import { AgentEvals } from '.';

export function Example() {
  return <AgentEvals title="Version 1" cases={[{ id: 'a', name: 'A', result: 'passed' }]} />;
}
