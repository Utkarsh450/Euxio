import { ProgressTracker } from '.';

export function Example() {
  return (
    <ProgressTracker
      steps={[
        { id: 'cart', label: 'Cart' },
        { id: 'pay', label: 'Pay' },
      ]}
      current={1}
    />
  );
}
