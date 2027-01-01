import { SlideToConfirm } from '.';

const wait = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return <SlideToConfirm onConfirm={wait} />;
}
