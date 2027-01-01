import { useState } from 'react';
import { AssigneePicker } from '.';

export function Example() {
  const [people, setPeople] = useState<readonly string[]>(['mina']);
  return (
    <AssigneePicker
      people={[{ id: 'mina', name: 'Mina Okafor' }]}
      value={people}
      onValueChange={setPeople}
    />
  );
}
