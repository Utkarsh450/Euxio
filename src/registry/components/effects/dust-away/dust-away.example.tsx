import { useState } from 'react';
import { DustAway } from '.';

export function Example() {
  const [gone, setGone] = useState(false);
  return (
    <DustAway gone={gone}>
      <button type="button" onClick={() => setGone(true)}>
        Delete
      </button>
    </DustAway>
  );
}
