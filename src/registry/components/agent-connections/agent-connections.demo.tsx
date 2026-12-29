import { CalendarDays, FolderOpen, GitBranch, Mail, ReceiptText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DemoStage, OutcomeSetting } from '@/registry/demo-kit';
import { AgentConnections } from './agent-connections.component';
import { agentConnectionsMeta } from './agent-connections.meta';
import type { AgentConnection } from './agent-connections.types';

const first: readonly AgentConnection[] = [
  {
    id: 'code',
    name: 'Repositories',
    address: 'mcp.acme.dev/git',
    icon: <GitBranch className="text-[#ff7a1a]" />,
    status: 'on',
    tools: [
      { id: 'read', name: 'read_file', about: 'Looks at any file', access: 'always' },
      { id: 'open', name: 'open_pull_request', about: 'Suggests a change', access: 'ask' },
      { id: 'merge', name: 'merge_branch', about: 'Puts a change live', access: 'never' },
    ],
  },
  {
    id: 'files',
    name: 'Files',
    address: 'npx files ~/Documents',
    icon: <FolderOpen className="text-[#1f6bff]" />,
    status: 'on',
    tools: [
      { id: 'list', name: 'list_folder', access: 'always' },
      { id: 'write', name: 'write_file', access: 'ask' },
    ],
  },
  {
    id: 'calendar',
    name: 'Calendar',
    address: 'mcp.acme.dev/calendar',
    icon: <CalendarDays className="text-[#e8437f]" />,
    status: 'off',
    tools: [
      { id: 'free', name: 'find_free_time', access: 'always' },
      { id: 'invite', name: 'send_invite', access: 'ask' },
    ],
  },
  {
    id: 'mail',
    name: 'Mail',
    address: 'mcp.acme.dev/mail',
    icon: <Mail className="text-[#12a150]" />,
    status: 'on',
    tools: [{ id: 'draft', name: 'write_draft', access: 'always' }],
  },
  {
    id: 'billing',
    name: 'Billing',
    address: 'mcp.acme.dev/billing',
    icon: <ReceiptText className="text-[#f5a300]" />,
    status: 'failed',
    error: 'The key ran out yesterday',
    tools: [
      { id: 'invoices', name: 'list_invoices', access: 'always' },
      { id: 'refund', name: 'refund_payment', access: 'ask' },
    ],
  },
];

export function AgentConnectionsDemo() {
  const [connections, setConnections] = useState(first);
  const [fails, setFails] = useState(false);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());
  useEffect(() => {
    const all = timers.current;
    return () => all.forEach(clearTimeout);
  }, []);

  const set = (id: string, part: Partial<AgentConnection>) =>
    setConnections((now) => now.map((one) => (one.id === id ? { ...one, ...part } : one)));
  /** A real app talks to the server here. */
  function connect(id: string) {
    set(id, { status: 'connecting' });
    clearTimeout(timers.current.get(id));
    timers.current.set(
      id,
      setTimeout(
        () =>
          set(id, fails ? { status: 'failed', error: 'No answer after 10 s' } : { status: 'on' }),
        1900,
      ),
    );
  }
  return (
    <DemoStage
      soft
      name={agentConnectionsMeta.name}
      settings={<OutcomeSetting fails={fails} onFailsChange={setFails} />}
    >
      <div className="flex max-h-full w-full justify-center overflow-y-auto rounded-2xl p-1">
        <AgentConnections
          connections={connections}
          onRetry={connect}
          onToggle={(id, on) => {
            if (on) connect(id);
            else {
              clearTimeout(timers.current.get(id));
              set(id, { status: 'off' });
            }
          }}
          onAccessChange={(server, tool, access) =>
            setConnections((now) =>
              now.map((one) =>
                one.id === server
                  ? {
                      ...one,
                      tools: one.tools.map((each) =>
                        each.id === tool ? { ...each, access } : each,
                      ),
                    }
                  : one,
              ),
            )
          }
        />
      </div>
    </DemoStage>
  );
}
