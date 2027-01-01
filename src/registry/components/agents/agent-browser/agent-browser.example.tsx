import { AgentBrowser } from '.';

export function Example() {
  return (
    <AgentBrowser
      agent="Buyer"
      address="a.test"
      action="Looks"
      control="agent"
      onControlChange={() => {}}
      pointer={{ x: 10, y: 10 }}
    >
      Page
    </AgentBrowser>
  );
}
