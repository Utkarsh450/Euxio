import { GitBranch, Inbox, Mail, MessageSquare, Search, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ChoiceSetting, DemoStage, OutcomeSetting, RangeSetting } from '@/registry/demo-kit';
import { RopeFlow } from './rope-flow.component';
import { ropeFlowMeta } from './rope-flow.meta';
import type { FlowState } from './rope-flow.types';

const first = [
  {
    id: 'inbox',
    label: 'New tickets',
    done: '12 found',
    icon: <Inbox className="text-[#1f6bff]" />,
    x: 14,
    y: 46,
  },
  {
    id: 'read',
    label: 'Read them all',
    done: '12 read',
    icon: <Search className="text-[#00a3a3]" />,
    x: 39,
    y: 24,
  },
  {
    id: 'sort',
    label: 'Find topics',
    done: '3 topics',
    icon: <GitBranch className="text-[#ff7a1a]" />,
    x: 39,
    y: 72,
  },
  {
    id: 'write',
    label: 'Write replies',
    done: '9 drafts',
    icon: <Sparkles className="text-[#f5a300]" />,
    x: 65,
    y: 46,
  },
  {
    id: 'send',
    label: 'Send them',
    done: '9 sent',
    icon: <Mail className="text-[#e8437f]" />,
    x: 86,
    y: 22,
  },
  {
    id: 'tell',
    label: 'Tell the team',
    done: 'In #support',
    icon: <MessageSquare className="text-[#12a150]" />,
    x: 86,
    y: 76,
  },
];
const links = [
  { from: 'inbox', to: 'read' },
  { from: 'inbox', to: 'sort' },
  { from: 'read', to: 'write' },
  { from: 'sort', to: 'write' },
  { from: 'write', to: 'send' },
  { from: 'write', to: 'tell' },
];
/** Which steps run at the same time, one group after the other. */
const groups = [['inbox'], ['read', 'sort'], ['write'], ['send', 'tell']];
const colors = [
  { value: '#1f6bff', label: 'Blue', color: '#1f6bff' },
  { value: '#12a150', label: 'Green', color: '#12a150' },
  { value: '#e8437f', label: 'Pink', color: '#e8437f' },
  { value: '#ff7a1a', label: 'Orange', color: '#ff7a1a' },
] as const;

export function RopeFlowDemo() {
  const [places, setPlaces] = useState(first);
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [slack, setSlack] = useState(0.16);
  const [color, setColor] = useState<(typeof colors)[number]['value']>(colors[0].value);
  const [fails, setFails] = useState(false);
  const failsHere = fails && round === 2;

  useEffect(() => {
    if (!playing) return undefined;
    // It rests at the end, and longer after a problem. Then it starts over.
    const rests = round === groups.length || failsHere;
    const timer = setTimeout(() => setRound(rests ? 0 : round + 1), rests ? 2600 : 2100);
    return () => clearTimeout(timer);
  }, [round, playing, failsHere]);

  const steps = useMemo(
    () =>
      places.map(({ done, ...step }) => {
        const group = groups.findIndex((ids) => ids.includes(step.id));
        const now: FlowState = failsHere ? 'failed' : 'running';
        const state: FlowState = group < round ? 'done' : group === round ? now : 'waiting';
        const notes: Partial<Record<FlowState, string>> = {
          done,
          failed: 'No answer',
          running: 'Working…',
        };
        const note = notes[state];
        return { ...step, state, ...(note && { note }) };
      }),
    [places, round, failsHere],
  );
  return (
    <DemoStage
      fill
      name={ropeFlowMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <>
          <RangeSetting
            label="Slack"
            min={0}
            max={0.6}
            step={0.02}
            value={slack}
            onChange={setSlack}
          />
          <ChoiceSetting label="Color" options={colors} value={color} onChange={setColor} />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <RopeFlow
        label="Answer support tickets"
        steps={steps}
        links={links}
        slack={slack}
        color={color}
        onStepMove={(id, place) =>
          setPlaces((now) => now.map((step) => (step.id === id ? { ...step, ...place } : step)))
        }
        className="size-full"
      />
    </DemoStage>
  );
}
