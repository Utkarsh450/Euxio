import { useState } from 'react';
import { InlineEdit } from '.';

export function Example() {
  const [name, setName] = useState('Acme');
  return <InlineEdit label="Name" value={name} onSave={setName} />;
}
