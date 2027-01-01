import { SecurityCheck } from '.';

export function Example() {
  return (
    <SecurityCheck
      account="Acme"
      issues={[{ id: 'a', label: 'Old device' }]}
      solved={[]}
      onSolvedChange={() => {}}
    />
  );
}
