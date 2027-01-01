import { TearTicket } from '.';

export function Example() {
  return (
    <TearTicket
      ticket={{
        look: 'cinema',
        title: 'Film',
        by: 'Drama',
        facts: [{ label: 'Screen', value: '3' }],
        stub: [{ label: 'Seat', value: 'H 9' }],
        code: 'H9',
      }}
    />
  );
}
