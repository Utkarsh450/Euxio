import { AgentDiff } from '.';

export function Example() {
  return (
    <AgentDiff
      files={[
        {
          id: 'a',
          path: 'a.ts',
          change: 'edited',
          patch: '@@ -1 +1 @@\n-a\n+b',
          status: 'waiting',
        },
      ]}
      onDecide={() => {}}
    />
  );
}
