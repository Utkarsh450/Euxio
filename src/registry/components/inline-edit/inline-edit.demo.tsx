import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { InlineEdit } from './inline-edit.component';
import { inlineEditMeta } from './inline-edit.meta';

export function InlineEditDemo() {
  const [name, setName] = useState('Northstar Studio');
  const [fails, setFails] = useState(false);
  return (
    <DemoStage
      enlarge="center"
      name={inlineEditMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="w-80 max-w-full rounded-2xl border border-border px-2 pt-4 pb-2">
        <InlineEdit
          className="w-full"
          label="Workspace name"
          value={name}
          validate={(value) => (value ? undefined : 'Enter a name')}
          onSave={async (value, { signal }) => {
            await fakeRequest(signal, 800);
            if (fails) throw new Error('Could not save. Try again.');
            setName(value);
          }}
        />
      </div>
    </DemoStage>
  );
}
