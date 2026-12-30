import { Database, FolderInput, Mail } from 'lucide-react';
import type { AgentIdentity } from '@/registry/core/agent-status';
import { People, RowsGone } from './agent-approval.demo.effects';
import type { AgentApprovalProps } from './agent-approval.types';

export const agent: AgentIdentity = { id: 'builder', name: 'Builder', color: '#6d3fd6' };
export const SECONDS = 90;

type Request = Pick<AgentApprovalProps, 'title' | 'target' | 'effect' | 'danger' | 'icon'> & {
  command: string;
};

export const requests = {
  delete: {
    title: 'Delete 214 inactive customers',
    icon: <Database className="text-[#3a62b8] dark:text-[#8fb0f2]" />,
    target: 'Production database',
    effect: <RowsGone before={1284} gone={214} note="They lose access at once. No undo." />,
    danger: true,
    command: "DELETE FROM customers\nWHERE last_seen < '2024-01-01';",
  },
  send: {
    title: 'Send the launch email',
    icon: <Mail className="text-orange-600 dark:text-orange-400" />,
    target: 'hello@example.com to the waitlist',
    effect: (
      <People names={['Mia', 'Jonas', 'Sara', 'Alex']} all={1280} note="Goes out right away" />
    ),
    danger: false,
    command: 'Subject: You are in\n\nYour early access starts today.',
  },
  long: {
    icon: <FolderInput className="text-violet-600 dark:text-violet-400" />,
    title:
      'Move every file that was not opened in the last two years to the archive, and rename the ones with the same name',
    target:
      '/Volumes/Shared/Marketing/Campaigns/2021-2024/Final/Final-2/really-final-this-time_please-use-this-one.sketch',
    effect:
      'About 18,400 files move to another disk. Links in old documents stop working until someone updates them, and the search needs a few hours to catch up.',
    danger: true,
    command: Array.from(
      { length: 60 },
      (_, line) => `mv "campaign-${line + 1}/final.sketch" "/archive/campaign-${line + 1}/"`,
    ).join('\n'),
  },
} as const satisfies Record<string, Request>;

export type RequestName = keyof typeof requests;

export const asks: Readonly<Record<RequestName, string>> = {
  delete: 'Clean up customers who left us.',
  send: 'Tell the waitlist that we are live.',
  long: 'Tidy up the shared disk.',
};
