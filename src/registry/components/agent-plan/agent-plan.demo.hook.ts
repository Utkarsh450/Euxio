import { useEffect, useRef, useState } from 'react';
import { fakeRequest } from '@/registry/demo-kit';
import { plans, type PlanName } from './agent-plan.demo.data';
import type { PlanStatus, PlanStep, PlanStepStatus } from './agent-plan.types';

interface Run {
  steps: readonly PlanStep[];
  status: PlanStatus;
  /** The step that runs now. */
  at: number;
  failed: boolean;
  pending: boolean;
  error?: string;
}
const fresh = (name: PlanName): Run => ({
  steps: plans[name].steps,
  status: 'waiting',
  at: 0,
  failed: false,
  pending: false,
});

/** Asks, then runs the steps. With `fails`, the first answer gets lost, and later a step breaks. */
export function usePlanRun(name: PlanName, fails: boolean) {
  const [run, setRun] = useState(() => fresh(name));
  const [paused, setPaused] = useState(false);
  const request = useRef<AbortController>(null);
  const works = run.status === 'approved' && !run.failed && run.at < run.steps.length;
  const running = works && !paused;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(
      () =>
        setRun((now) => {
          const breaks = fails && now.at === Math.floor(now.steps.length / 2);
          return breaks ? { ...now, failed: true } : { ...now, at: now.at + 1 };
        }),
      run.steps.length > 20 ? 90 : 1100,
    );
    return () => clearInterval(timer);
  }, [running, run.steps.length, fails]);

  function restart(next: PlanName) {
    request.current?.abort();
    setPaused(false);
    setRun(fresh(next));
  }

  async function answer(status: PlanStatus) {
    const current = new AbortController();
    request.current = current;
    const again = run.error !== undefined;
    setRun(({ error: _error, ...now }) => ({ ...now, pending: true }));
    try {
      await fakeRequest(current.signal, 800);
    } catch {
      return;
    }
    if (current.signal.aborted) return;
    setRun((now) =>
      fails && !again
        ? { ...now, pending: false, error: 'No connection to the agent. Please try again.' }
        : { ...now, pending: false, status },
    );
  }

  const statusOf = (index: number): PlanStepStatus => {
    if (index < run.at) return 'done';
    if (index > run.at) return 'queued';
    return run.failed ? 'failed' : 'running';
  };

  return {
    run,
    steps:
      run.status === 'approved'
        ? run.steps.map((step, index) => ({ ...step, status: statusOf(index) }))
        : run.steps,
    running,
    change: (steps: readonly PlanStep[]) => setRun((now) => ({ ...now, steps })),
    answer,
    restart,
    play: (next: boolean) => {
      if (next && !works) restart(name);
      else setPaused(!next);
    },
  };
}
