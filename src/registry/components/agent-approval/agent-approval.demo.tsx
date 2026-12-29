import { useEffect, useRef, useState } from 'react';
import {
  ChatBubble,
  ChoiceSetting,
  DemoStage,
  fakeRequest,
  OutcomeSetting,
} from '@/registry/demo-kit';
import { AgentApproval } from './agent-approval.component';
import { agent, asks, requests, SECONDS, type RequestName } from './agent-approval.demo.data';
import { agentApprovalMeta } from './agent-approval.meta';
import type { ApprovalStatus } from './agent-approval.types';

const names = [
  { value: 'delete', label: 'Delete' },
  { value: 'send', label: 'Send' },
  { value: 'long', label: 'Long text' },
] as const;

interface Ask {
  status: ApprovalStatus;
  left: number;
  pending?: 'approve' | 'reject';
  error?: string;
  note?: string;
}
const fresh: Ask = { status: 'waiting', left: SECONDS };

export function AgentApprovalDemo() {
  const [name, setName] = useState<RequestName>('delete');
  const [ask, setAsk] = useState(fresh);
  const [command, setCommand] = useState<string>(requests.delete.command);
  const [fails, setFails] = useState(false);
  const [playing, setPlaying] = useState(true);
  const request = useRef<AbortController>(null);
  const counting = playing && ask.status === 'waiting' && !ask.pending;

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!counting) return undefined;
    const timer = setInterval(() => {
      setAsk((now) => {
        if (now.left > 1) return { ...now, left: now.left - 1 };
        return {
          status: 'expired',
          left: 0,
          note: 'Nobody answered in time. Nothing was changed.',
        };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [counting]);

  function start(next: RequestName) {
    request.current?.abort();
    setName(next);
    setCommand(requests[next].command);
    setAsk(fresh);
  }

  async function answer(pending: 'approve' | 'reject', note: string) {
    const current = new AbortController();
    request.current = current;
    setAsk(({ left, status }) => ({ status, left, pending }));
    try {
      await fakeRequest(current.signal);
    } catch {
      return;
    }
    if (current.signal.aborted) return;
    if (fails) {
      setAsk(({ left, status }) => ({
        status,
        left,
        error: 'No connection to the agent. Nothing was changed, so you can try again.',
      }));
    } else setAsk({ status: pending === 'approve' ? 'approved' : 'rejected', left: 0, note });
  }

  return (
    <DemoStage
      soft
      name={agentApprovalMeta.name}
      playing={counting}
      onPlayingChange={(next) => {
        if (next && ask.status !== 'waiting') start(name);
        setPlaying(next);
      }}
      settings={
        <>
          <ChoiceSetting label="Request" options={names} value={name} onChange={start} />
          <OutcomeSetting fails={fails} onFailsChange={setFails} />
        </>
      }
    >
      <div className="flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl p-1 *:shrink-0 @max-2xl:max-h-[calc(100%-6.5rem)]">
        <ChatBubble>{asks[name]}</ChatBubble>
        <AgentApproval
          key={name}
          {...requests[name]}
          agent={agent}
          command={command}
          status={ask.status}
          expiresIn={ask.left}
          pending={ask.pending}
          error={ask.error}
          note={ask.note}
          onEdit={setCommand}
          onApprove={() => void answer('approve', 'By you, just now')}
          onReject={(reason) =>
            void answer('reject', reason ? `By you: “${reason}”` : 'By you, just now')
          }
        />
      </div>
    </DemoStage>
  );
}
