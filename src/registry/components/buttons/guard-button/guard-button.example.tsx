import { GuardButton } from '.';

export function Example() {
  return <GuardButton label="Delete" onConfirm={async () => undefined} />;
}
