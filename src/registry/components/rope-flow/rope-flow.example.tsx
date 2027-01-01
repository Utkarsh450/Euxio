import { RopeFlow } from '.';

export function Example() {
  return (
    <RopeFlow
      label="Flow"
      steps={[{ id: 'a', label: 'Read', state: 'running', x: 50, y: 50 }]}
      links={[]}
    />
  );
}
