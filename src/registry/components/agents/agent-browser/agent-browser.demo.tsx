import { useState } from 'react';
import { ChoiceSetting, DemoStage, useDemoTicks } from '@/registry/demo-kit';
import { AgentBrowser } from './agent-browser.component';
import { agentBrowserMeta } from './agent-browser.meta';

const colors = [
  { value: '#4873cd', label: 'Blue', color: '#4873cd' },
  { value: '#0f7a43', label: 'Green', color: '#0f7a43' },
  { value: '#b8325f', label: 'Pink', color: '#b8325f' },
] as const;
type Color = (typeof colors)[number]['value'];

const breads = [
  { id: 'rye', name: 'Rye', price: '$6', look: 'bg-[#d9a05b]' },
  { id: 'fennel', name: 'Fennel', price: '$7', look: 'bg-[#9db76a]' },
  { id: 'seed', name: 'Seeds', price: '$6', look: 'bg-[#c9785a]' },
];
const days = ['Thu', 'Fri', 'Sat'];

/** What it does, one thing after the other. */
const steps = [
  { x: 52, y: 34, clicks: 1, action: 'Chooses the fennel bread', bread: 'fennel', day: '' },
  {
    x: 83,
    y: 34,
    clicks: 1,
    action: 'Compares it with the one with seeds',
    bread: 'fennel',
    day: '',
  },
  { x: 47, y: 71, clicks: 2, action: 'Picks Friday for the delivery', bread: 'fennel', day: 'Fri' },
  {
    x: 80,
    y: 74,
    clicks: 2,
    action: 'Checks the total before it orders',
    bread: 'fennel',
    day: 'Fri',
  },
] as const;

export function AgentBrowserDemo() {
  const [color, setColor] = useState<Color>('#4873cd');
  const [control, setControl] = useState<'agent' | 'person'>('agent');
  const [at, setAt] = useState(0);
  const [mine, setMine] = useState({ bread: '', day: '' });
  const ref = useDemoTicks(2200, () => {
    if (control === 'agent') setAt((now) => now + 1);
  });
  const step = steps[at % steps.length] ?? steps[0];
  const bread = mine.bread || step.bread;
  const day = mine.day || step.day;
  return (
    <DemoStage
      name={agentBrowserMeta.name}
      settings={
        <ChoiceSetting label="Pointer" options={colors} value={color} onChange={setColor} />
      }
    >
      <div ref={ref} className="flex w-full justify-center">
        <AgentBrowser
          agent="Buyer"
          address="fennel-and-rye.example/order"
          action={step.action}
          pointer={{
            x: step.x,
            y: step.y,
            clicks: Math.floor(at / steps.length) * 2 + step.clicks,
          }}
          control={control}
          onControlChange={(next) => {
            setControl(next);
            if (next === 'agent') setMine({ bread: '', day: '' });
          }}
          color={color}
        >
          <div className="p-4">
            <div className="grid grid-cols-3 gap-2">
              {breads.map(({ id, name, price, look }) => (
                <button
                  key={id}
                  type="button"
                  aria-label={`${name}, ${price}`}
                  aria-pressed={id === bread}
                  onClick={() => setMine((now) => ({ ...now, bread: id }))}
                  className="cursor-pointer rounded-xl border border-border p-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-foreground"
                >
                  <span className={`block h-16 rounded-lg ${look}`} />
                  <span className="mt-1.5 flex flex-wrap justify-between gap-x-2 px-1 text-xs font-medium">
                    <span>{name}</span>
                    <span>{price}</span>
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-1.5">
              {days.map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={name === day}
                  onClick={() => setMine((now) => ({ ...now, day: name }))}
                  className="h-9 grow cursor-pointer rounded-full border border-border text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:border-transparent aria-pressed:bg-foreground aria-pressed:text-background"
                >
                  {name}
                </button>
              ))}
              <span className="grow-2 pl-2 text-right text-xs text-muted-foreground">
                {day ? 'Total $7' : 'Pick a day'}
              </span>
            </div>
          </div>
        </AgentBrowser>
      </div>
    </DemoStage>
  );
}
