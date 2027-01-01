import { useEffect, useState } from 'react';
import { begin, fleets, tick, type DemoAgent, type FleetName } from './agent-fleet.demo.data';

const fresh = (name: FleetName): readonly DemoAgent[] => fleets[name].map(begin);

/** Agents that work without a server. With `fails`, some of them break on the way. */
export function useFleet(name: FleetName, fails: boolean) {
  const [agents, setAgents] = useState(() => fresh(name));
  const [paused, setPaused] = useState(false);
  const works = agents.some(({ status }) => status === 'running' || status === 'queued');
  const running = works && !paused;

  useEffect(() => {
    if (!running) return undefined;
    const seconds = name === 'many' ? 0.25 : 0.5;
    const places = name === 'many' ? 12 : 2;
    const timer = setInterval(
      () => setAgents((now) => tick(now, { seconds, fails, places })),
      seconds * 1000,
    );
    return () => clearInterval(timer);
  }, [running, name, fails]);

  const change = (id: string, next: (agent: DemoAgent) => DemoAgent) =>
    setAgents((now) => now.map((agent) => (agent.id === id ? next(agent) : agent)));

  function restart(next: FleetName) {
    setPaused(false);
    setAgents(fresh(next));
  }

  return {
    agents,
    running,
    restart,
    play: (next: boolean) => {
      if (next && !works) restart(name);
      else setPaused(!next);
    },
    stop: (id: string) =>
      change(id, (agent) => ({ ...agent, status: 'stopped', step: 'Stopped by you' })),
    // The second try works.
    retry: (id: string) =>
      change(id, ({ breaks: _breaks, ...agent }) =>
        begin({ ...agent, status: 'running', progress: 0, runtime: 0 }),
      ),
    allow: (id: string) => change(id, (agent) => begin({ ...agent, status: 'running' })),
  };
}
