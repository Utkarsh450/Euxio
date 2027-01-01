import { FileCode, FileText } from 'lucide-react';
import { AgentFace } from '@/registry/core/agent-status';
import type { ComposerAttachment, ComposerMention } from './agent-composer.types';

const agent = (id: string, name: string, color: string, hint: string): ComposerMention => ({
  id,
  label: name,
  hint,
  icon: <AgentFace agent={{ id, name, color }} />,
});

const people: readonly ComposerMention[] = [
  agent('builder', 'Builder', '#6d3fd1', 'Writes code'),
  agent('reviewer', 'Reviewer', '#0a7d5a', 'Checks changes'),
  agent('writer', 'Writer', '#b4540a', 'Writes texts'),
  { id: 'card', label: 'plan-card.tsx', hint: 'src/pricing', icon: <FileCode /> },
  { id: 'prices', label: 'prices.md', hint: 'notes', icon: <FileText /> },
];

const file = (name: string, size: number): ComposerAttachment => ({
  id: name,
  name,
  size,
  status: 'done',
});

interface Start {
  value: string;
  attachments: readonly ComposerAttachment[];
  mentions: readonly ComposerMention[];
}

export const starts = {
  draft: {
    value: '@Builder please use the new prices from the sheet, and keep the old layout.',
    attachments: [file('prices-2026.csv', 18_400), file('layout.png', 1_240_000)],
    mentions: people,
  },
  empty: { value: '', attachments: [], mentions: people },
  long: {
    value: Array.from(
      { length: 14 },
      (_, at) =>
        `${at + 1}. Check https://example.com/a/very/long/address/without/any/spaces/page-${at + 1} and tell @Reviewer`,
    ).join('\n'),
    attachments: Array.from({ length: 24 }, (_, at) =>
      file(`meeting-notes-with-a-very-long-name-number-${at + 1}.pdf`, 90_000 * (at + 1)),
    ),
    mentions: [
      ...people,
      ...Array.from({ length: 60 }, (_, at) => ({
        id: `page-${at + 1}`,
        label: `page-${at + 1}.md`,
        hint: 'pages',
        icon: <FileText />,
      })),
    ],
  },
} as const satisfies Record<string, Start>;

export type StartName = keyof typeof starts;
