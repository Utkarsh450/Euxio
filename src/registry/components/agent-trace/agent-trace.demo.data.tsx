import { Check, Globe, Lightbulb, PencilLine, Terminal } from 'lucide-react';
import type { AgentStep } from './agent-trace.types';

interface Scene {
  working: string;
  step: Omit<AgentStep, 'status'>;
}

const scenes = (fails: boolean): Scene[] => [
  {
    working: 'Thinking',
    step: {
      id: 'think',
      label: 'Thought it through',
      icon: <Lightbulb />,
      color: '#8b5cf6',
      note: '2.4 s',
      detail:
        'The button jumps because its label changes width. Keep the old width while it loads.',
    },
  },
  {
    working: 'Searching the web',
    step: {
      id: 'search',
      label: 'Read 3 pages',
      icon: <Globe />,
      color: '#0ea5e9',
      note: '1.1 s',
      detail: 'Layout shift, button states, and motion for loading labels.',
    },
  },
  {
    working: 'Editing button.tsx',
    step: {
      id: 'edit',
      label: 'Edited button.tsx',
      icon: <PencilLine />,
      color: '#f59e0b',
      note: '+12 −3',
    },
  },
  {
    working: 'Running the tests',
    step: fails
      ? {
          id: 'test',
          label: '1 of 24 tests failed',
          icon: <Terminal />,
          note: '3.8 s',
          detail: 'button.test.tsx: expected the width to stay 132, got 118.',
        }
      : {
          id: 'test',
          label: '24 tests passed',
          icon: <Check />,
          color: '#22c55e',
          note: '3.8 s',
        },
  },
];

/** Each step takes two beats: working, then done. */
export function stepsAt(beat: number, fails: boolean): AgentStep[] {
  return scenes(fails)
    .slice(0, Math.floor(beat / 2) + 1)
    .map(({ working, step }, index) => {
      if (beat <= index * 2) {
        const { note: _note, detail: _detail, ...rest } = step;
        return { ...rest, label: working, status: 'running' };
      }
      return { ...step, status: fails && step.id === 'test' ? 'failed' : 'done' };
    });
}

export const lastBeat = 7;
