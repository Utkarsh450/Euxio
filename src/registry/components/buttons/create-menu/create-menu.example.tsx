import { CreateMenu } from '.';

export function Example() {
  return <CreateMenu items={[{ id: 'page', label: 'Page', onSelect: () => {} }]} />;
}
