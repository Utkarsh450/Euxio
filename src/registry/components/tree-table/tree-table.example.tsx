import { TreeTable } from '.';

export function Example() {
  return (
    <TreeTable
      label="Files"
      columns={['Name', 'Size']}
      rows={[{ id: 'a', name: 'Brand', cells: ['2 MB'], children: 'later' }]}
      onLoad={async () => [{ id: 'b', name: 'Logo' }]}
    />
  );
}
