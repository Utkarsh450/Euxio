import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { DemoStage, RangeSetting } from '@/registry/demo-kit';
import { ToastStack } from './toast-stack.component';
import { useToasts } from './toast.hook';
import { toastMeta } from './toast.meta';
import type { ToastMessage } from './toast.types';

const first: readonly ToastMessage[] = [
  { id: 'saved', tone: 'success', title: 'Changes saved', duration: Infinity },
  {
    id: 'joined',
    title: 'Maya joined your team',
    description: 'They can view and comment.',
    duration: Infinity,
  },
  {
    id: 'failed',
    tone: 'error',
    title: 'Export failed',
    description: 'The connection dropped.',
    action: { label: 'Retry', onClick: () => {} },
  },
];

export function ToastDemo() {
  const { toasts, add, update, dismiss } = useToasts(first);
  const [playing, setPlaying] = useState(false);
  const [peek, setPeek] = useState(14);
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  function exportFile() {
    const id = add({ tone: 'loading', title: 'Exporting report' });
    timers.current.add(
      setTimeout(
        () => update(id, { tone: 'success', title: 'Report ready', description: 'report.pdf' }),
        1500,
      ),
    );
  }

  function archive() {
    add({
      title: 'Project archived',
      action: { label: 'Undo', onClick: () => add({ tone: 'success', title: 'Project is back' }) },
    });
  }

  const play = useEffectEvent((step: number) => (step % 2 ? archive() : exportFile()));
  useEffect(() => {
    if (!playing) return undefined;
    let step = 0;
    const next = () => {
      play(step);
      step += 1;
      if (step === 3) setPlaying(false);
    };
    const start = setTimeout(next, 0);
    const timer = setInterval(next, 1800);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [playing]);

  // The error toast's Retry runs the export again.
  const shown = toasts.map((toast) =>
    toast.id === 'failed' ? { ...toast, action: { label: 'Retry', onClick: exportFile } } : toast,
  );

  return (
    <DemoStage
      name={toastMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <RangeSetting label="Peek" min={6} max={24} unit="px" value={peek} onChange={setPeek} />
      }
    >
      {shown.length > 0 ? (
        <ToastStack toasts={shown} onDismiss={dismiss} peek={peek} />
      ) : (
        <button
          type="button"
          onClick={archive}
          className="min-h-11 cursor-pointer rounded-full bg-secondary px-5 text-sm font-medium text-secondary-foreground"
        >
          Archive project
        </button>
      )}
    </DemoStage>
  );
}
