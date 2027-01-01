import type { FleetAgent } from './agent-fleet.types';

export interface DemoAgent extends FleetAgent {
  steps: readonly string[];
  /** How much of its work it does in one tick. */
  speed: number;
  /** Where it has to ask, from 0 to 1. */
  asks?: number;
  /** Where it breaks when the demo has to fail, from 0 to 1. */
  breaks?: number;
}

const usual: readonly DemoAgent[] = [
  {
    id: 'builder',
    name: 'Builder',
    color: '#6d3fd1',
    status: 'running',
    progress: 0.58,
    runtime: 134,
    speed: 0.025,
    steps: ['Reading the brief', 'Building the pricing page', 'Fixing the last test'],
  },
  {
    id: 'writer',
    name: 'Writer',
    color: '#b4540a',
    status: 'waiting',
    progress: 0.5,
    runtime: 48,
    speed: 0.04,
    need: 'Send the email to 1,240 people?',
    steps: ['Writing the email', 'Sending the email'],
  },
  {
    id: 'tester',
    name: 'Tester',
    color: '#0a7d5a',
    status: 'running',
    progress: 0.2,
    runtime: 21,
    speed: 0.03,
    breaks: 0.45,
    steps: ['Opening the page', 'Trying the checkout', 'Trying it on a phone'],
  },
  {
    id: 'reviewer',
    name: 'Reviewer',
    color: '#1d5fc4',
    status: 'queued',
    speed: 0.05,
    steps: ['Reading the changes', 'Writing comments'],
  },
  {
    id: 'designer',
    name: 'Designer',
    color: '#b3246b',
    status: 'done',
    runtime: 305,
    speed: 0.05,
    steps: ['Made 3 drafts'],
  },
];

const colors = ['#6d3fd1', '#b4540a', '#0a7d5a', '#1d5fc4', '#b3246b'];

const many = Array.from({ length: 60 }, (_, at): DemoAgent => {
  const agent: DemoAgent = {
    id: `${at + 1}`,
    name: `Agent ${at + 1}`,
    color: colors[at % colors.length] ?? '#6d3fd1',
    status: 'queued',
    speed: 0.05 + (at % 7) * 0.02,
    need: 'May I overwrite the old file?',
    steps: ['Reading files', 'Translating a page', 'Checking the links'],
  };
  if (at % 13 === 4) agent.asks = 0.5;
  if (at % 9 === 2) agent.breaks = 0.4;
  return agent;
});

const words = 'with a very long name that nobody would choose but that still has to fit';

export const fleets = {
  usual,
  long: usual.map((agent) => ({
    ...agent,
    name: `${agent.name} ${words}`,
    need: 'Should the email also go to everyone who left in the last twelve months, although some of them asked not to be contacted again?',
    steps: agent.steps.map(
      (step) => `${step} at https://example.com/a/very/long/address/${agent.id}`,
    ),
  })),
  many,
  none: [],
} as const satisfies Record<string, readonly DemoAgent[]>;

export type FleetName = keyof typeof fleets;

const stepOf = ({ steps, progress = 0 }: DemoAgent) =>
  steps[Math.min(steps.length - 1, Math.floor(progress * steps.length))];

export function begin(agent: DemoAgent): DemoAgent {
  return agent.status === 'queued' ? agent : { ...agent, step: stepOf(agent) };
}

function work(agent: DemoAgent, seconds: number, fails: boolean): DemoAgent {
  const before = agent.progress ?? 0;
  const progress = before + agent.speed;
  const passes = (at: number | undefined) => at !== undefined && before < at && progress >= at;
  const next = { ...agent, progress, runtime: (agent.runtime ?? 0) + seconds };
  if (fails && passes(agent.breaks))
    return { ...next, status: 'failed', step: 'The page did not answer' };
  if (passes(agent.asks)) return { ...next, status: 'waiting' };
  if (progress >= 1) return { ...next, status: 'done', step: 'Finished' };
  return { ...next, step: stepOf(next) };
}

/** Everybody who runs gets a bit further. A free place goes to the next one in line. */
export function tick(
  agents: readonly DemoAgent[],
  { seconds, fails, places }: { seconds: number; fails: boolean; places: number },
): readonly DemoAgent[] {
  const moved = agents.map((agent) =>
    agent.status === 'running' ? work(agent, seconds, fails) : agent,
  );
  let free = places - moved.filter(({ status }) => status === 'running').length;
  return moved.map((agent) => {
    if (agent.status !== 'queued' || free <= 0) return agent;
    free -= 1;
    return begin({ ...agent, status: 'running', progress: 0, runtime: 0 });
  });
}
