import { ExpandingSearch } from '.';

export function Example() {
  return <ExpandingSearch onSearch={() => [{ id: 'a', label: 'Result' }]} onSelect={() => {}} />;
}
