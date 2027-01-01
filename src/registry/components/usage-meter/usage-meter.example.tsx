import { UsageMeter } from '.';

export function Example() {
  return (
    <UsageMeter label="Storage" total={100} parts={[{ id: 'a', label: 'Photos', value: 40 }]} />
  );
}
