import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { DeleteButton } from './delete-button.component';
import { deleteButtonMeta } from './delete-button.meta';

const files = ['IMG_0231.jpg', 'Invoice-march.pdf', 'Old draft.md'];

export function DeleteButtonDemo() {
  const [round, setRound] = useState(0);
  const [deleted, setDeleted] = useState(false);
  const [seconds, setSeconds] = useState(5);
  const [fails, setFails] = useState(false);
  const file = files[round % files.length] ?? '';
  return (
    <DemoStage
      enlarge="center"
      name={deleteButtonMeta.name}
      settings={
        <>
          <RangeSetting
            label="Time to undo"
            note="Counts from the next delete"
            min={2}
            max={10}
            unit="s"
            value={seconds}
            onChange={setSeconds}
          />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 pb-4">
        <p className="text-sm text-muted-foreground">
          {deleted ? <s>{file}</s> : <span className="text-foreground">{file}</span>}
        </p>
        <DeleteButton
          key={round}
          itemName={file}
          undoTime={seconds}
          onDelete={async ({ signal }) => {
            await fakeRequest(signal, 700);
            if (fails) throw new Error('Could not delete it. Try again.');
            setDeleted(true);
          }}
          onUndo={() => setDeleted(false)}
          onGone={() => {
            // The demo brings the next file, so it can be tried again.
            setTimeout(() => {
              setDeleted(false);
              setRound((now) => now + 1);
            }, 900);
          }}
        />
      </div>
    </DemoStage>
  );
}
