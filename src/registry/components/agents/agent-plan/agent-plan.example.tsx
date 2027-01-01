import { AgentPlan } from '.';

export function Example() {
  return (
    <AgentPlan
      title="Launch"
      steps={[{ id: 'a', label: 'Read' }]}
      status="waiting"
      onStepsChange={() => {}}
      onApprove={() => {}}
    />
  );
}
