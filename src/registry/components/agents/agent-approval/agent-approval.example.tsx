import { AgentApproval } from '.';

export function Example() {
  return (
    <AgentApproval
      title="Delete 3 rows"
      target="customers"
      effect="Cannot be undone"
      status="waiting"
      onApprove={() => {}}
      onReject={() => {}}
    />
  );
}
