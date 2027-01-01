import { Huddle } from '.';

export function Example() {
  return <Huddle people={[{ id: 'mina', name: 'Mina' }]} you={{ id: 'you', name: 'You' }} />;
}
