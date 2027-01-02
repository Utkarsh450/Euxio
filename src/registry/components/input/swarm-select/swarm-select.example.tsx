import { SwarmSelect } from '.';

const sizes = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large' },
];

export function Example() {
  return <SwarmSelect label="Size" options={sizes} defaultValue="m" />;
}
