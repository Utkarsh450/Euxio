import { useState } from 'react';
import { demoSettingStyles as setting, DemoStage } from '@/registry/demo-kit';
import { TaskBoard } from './task-board.component';
import { taskBoardMeta } from './task-board.meta';
import type { TaskColumn } from './task-board.types';

const first: readonly TaskColumn[] = [
  {
    id: 'todo',
    title: 'To do',
    cards: [
      { id: 'email', title: 'Launch email', detail: 'Marketing' },
      { id: 'icons', title: 'Update icons', detail: 'Design' },
      { id: 'faq', title: 'Answer FAQs', detail: 'Support' },
    ],
  },
  { id: 'done', title: 'Done', cards: [{ id: 'price', title: 'Set prices', detail: 'Product' }] },
];

export function TaskBoardDemo() {
  const [columns, setColumns] = useState(first);
  const [details, setDetails] = useState(true);
  return (
    <DemoStage
      opensOver
      name={taskBoardMeta.name}
      settings={
        <>
          <label className={setting.row}>
            Show teams
            <input
              type="checkbox"
              checked={details}
              onChange={(event) => setDetails(event.target.checked)}
              className={setting.checkbox}
            />
          </label>
          <button
            type="button"
            onClick={() => setColumns(first)}
            className="min-h-9 cursor-pointer font-medium underline-offset-4 hover:underline"
          >
            Put everything back
          </button>
        </>
      }
    >
      <TaskBoard
        label="Launch"
        columns={
          details
            ? columns
            : columns.map((column) => ({
                ...column,
                cards: column.cards.map(({ id, title }) => ({ id, title })),
              }))
        }
        onColumnsChange={setColumns}
        className="mt-10 self-start @2xl:mt-0 @2xl:max-w-2xl @2xl:self-center"
      />
    </DemoStage>
  );
}
