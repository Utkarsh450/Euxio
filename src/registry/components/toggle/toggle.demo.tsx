import { useState } from 'react';
import { DemoStage, fakeRequest, OutcomeSetting } from '@/registry/demo-kit';
import { Toggle } from './toggle.component';
import { toggleMeta } from './toggle.meta';

export function ToggleDemo() {
  const [fails, setFails] = useState(false);
  const [alerts, setAlerts] = useState(true);
  const [online, setOnline] = useState(false);
  return (
    <DemoStage
      enlarge="center"
      name={toggleMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="w-76 max-w-full space-y-4 rounded-3xl border border-border bg-card px-5 py-4 text-card-foreground">
        <Toggle
          label="Notifications"
          description="Changes at once"
          checked={alerts}
          onCheckedChange={setAlerts}
        />
        <Toggle
          label="Show when I am online"
          description="Saves first, like a real server"
          checked={online}
          onCheckedChange={async (next, { signal }) => {
            await fakeRequest(signal);
            if (fails) throw new Error('Could not save. Try again.');
            setOnline(next);
          }}
        />
      </div>
    </DemoStage>
  );
}
