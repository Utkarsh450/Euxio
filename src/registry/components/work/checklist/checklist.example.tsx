import { Checklist, useChecklist } from '.';

export function Example() {
  const list = useChecklist([{ id: 'one', text: 'First', done: false }]);
  return <Checklist label="Today" {...list} />;
}
