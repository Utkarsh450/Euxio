import type { FleetAgent, FleetStatus } from './agent-fleet.types';

/** What needs a person comes first. */
const ranks: Readonly<Record<FleetStatus, number>> = {
  waiting: 0,
  failed: 1,
  running: 2,
  queued: 3,
  stopped: 4,
  done: 4,
};

/** With `held`, everything keeps its place, and new agents come last. */
export function orderAgents(
  agents: readonly FleetAgent[],
  held?: readonly string[],
): readonly FleetAgent[] {
  const ranked = agents.toSorted((one, other) => ranks[one.status] - ranks[other.status]);
  if (!held) return ranked;
  const places = new Map(held.map((id, index) => [id, index]));
  const placeOf = ({ id }: FleetAgent) => places.get(id) ?? held.length;
  return ranked.toSorted((one, other) => placeOf(one) - placeOf(other));
}

const words: readonly (readonly [FleetStatus, (count: number) => string])[] = [
  ['waiting', (count) => (count === 1 ? '1 needs you' : `${count} need you`)],
  ['failed', (count) => `${count} failed`],
  ['running', (count) => `${count} running`],
  ['queued', (count) => `${count} queued`],
  ['stopped', (count) => `${count} stopped`],
  ['done', (count) => `${count} done`],
];

/** "1 needs you, 3 running" */
export function summary(agents: readonly FleetAgent[]): string {
  return words
    .map(
      ([status, say]) => [agents.filter((agent) => agent.status === status).length, say] as const,
    )
    .filter(([count]) => count > 0)
    .map(([count, say]) => say(count))
    .join(', ');
}

/** The line under the name. */
export function lineOf({ status, need, step }: FleetAgent): string | undefined {
  return status === 'waiting' ? (need ?? step) : step;
}

function named(agents: readonly FleetAgent[], one: string, many: string): string {
  const [first] = agents;
  if (!first) return '';
  if (agents.length > 1) return `${agents.length} agents ${many}`;
  return `${first.name} ${one}. ${lineOf(first) ?? ''}`.trim();
}

/** For screen readers. One for each kind, so a change in one does not repeat the others. */
export function announce(agents: readonly FleetAgent[]) {
  const all = (status: FleetStatus) => agents.filter((agent) => agent.status === status);
  return {
    waiting: named(all('waiting'), 'needs you', 'need you'),
    failed: named(all('failed'), 'failed', 'failed'),
    done: agents.length > 0 && all('done').length === agents.length ? 'All agents are done' : '',
  };
}
