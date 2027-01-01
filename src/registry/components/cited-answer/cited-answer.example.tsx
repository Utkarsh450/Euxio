import { CitedAnswer } from '.';

export function Example() {
  return (
    <CitedAnswer text="Hello. [1]" sources={[{ title: 'A', site: 'a.com', quote: 'Hello' }]} />
  );
}
