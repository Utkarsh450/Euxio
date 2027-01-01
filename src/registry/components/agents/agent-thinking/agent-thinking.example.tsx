import { AgentThinking } from '.';

export function Example() {
  return <AgentThinking thoughts={[{ id: 'a', text: 'Hm' }]} running={false} seconds={3} />;
}
