import { useEffect, useState } from 'react';
import type { Tool } from './agent-tool-call.demo.data';

const TICK = 0.1;
const start = { at: 0, spent: 0, attempt: 1, failed: false, times: [] as readonly number[] };

/** Runs one tool after the other. A failed one stops the row until somebody tries it again. */
export function useToolRun(tools: readonly Tool[], fails: boolean) {
  const [run, setRun] = useState(start);
  const [playing, setPlaying] = useState(true);
  const finished = run.at >= tools.length;
  const running = playing && !finished && !run.failed;

  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => {
      setRun((now) => {
        const tool = tools[now.at];
        if (!tool) return now;
        const spent = now.spent + TICK;
        if (spent < tool.takes) return { ...now, spent };
        if (fails && tool.error) return { ...now, spent, failed: true };
        return { ...start, at: now.at + 1, times: [...now.times, tool.takes] };
      });
    }, TICK * 1000);
    return () => clearInterval(timer);
  }, [running, tools, fails]);

  return {
    run,
    running,
    play: (next: boolean) => {
      if (next && (finished || run.failed)) setRun(start);
      setPlaying(next);
    },
    restart: () => setRun(start),
    retry: () => {
      setPlaying(true);
      setRun((now) => ({ ...now, spent: 0, failed: false, attempt: now.attempt + 1 }));
    },
  };
}
