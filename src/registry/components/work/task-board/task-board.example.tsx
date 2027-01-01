import { useState } from 'react';
import { TaskBoard, type TaskColumn } from '.';

export function Example() {
  const [columns, setColumns] = useState<readonly TaskColumn[]>([
    { id: 'todo', title: 'To do', cards: [{ id: 'a', title: 'Email' }] },
    { id: 'done', title: 'Done', cards: [] },
  ]);
  return <TaskBoard label="Launch" columns={columns} onColumnsChange={setColumns} />;
}
