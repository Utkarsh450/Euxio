import { AgentMap } from '.';

export function Example() {
  return (
    <AgentMap
      title="Team"
      columns={[
        { title: 'Agents', nodes: [{ id: 'a', label: 'Scout', role: 'Search', icon: 'S' }] },
      ]}
      links={[]}
      selected={null}
      onSelectedChange={() => {}}
    />
  );
}
