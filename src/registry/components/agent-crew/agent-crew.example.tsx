import { AgentCrew } from '.';

export function Example() {
  return (
    <AgentCrew
      lead={{ id: 'a', name: 'A', color: '#333' }}
      task="Ship it"
      members={[
        { id: 'b', name: 'B', color: '#444', doing: 'Reads', status: 'working', steps: 3, done: 1 },
      ]}
      seconds={12}
      history={[['b']]}
    />
  );
}
