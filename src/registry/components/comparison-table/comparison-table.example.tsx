import { ComparisonTable } from '.';

export function Example() {
  return (
    <ComparisonTable
      caption="Us and them"
      columns={[
        { id: 'us', name: 'Us' },
        { id: 'them', name: 'Them' },
      ]}
      rows={[{ id: 'a', label: 'Fresh', values: { us: true, them: false } }]}
    />
  );
}
