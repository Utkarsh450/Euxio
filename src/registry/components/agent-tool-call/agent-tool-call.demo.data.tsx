import { FileText, Search, Table2 } from 'lucide-react';
import type { AgentToolCallProps } from './agent-tool-call.types';

export type Tool = Pick<AgentToolCallProps, 'name' | 'summary' | 'icon' | 'input' | 'output'> & {
  id: string;
  /** Seconds until it is done. */
  takes: number;
  /** Fails when the demo asks for a failure. */
  error?: string;
};

const usual: readonly Tool[] = [
  {
    id: 'search',
    name: 'search_web',
    summary: 'Look for team plans under $20',
    icon: <Search className="text-[#3a62b8] dark:text-[#8fb0f2]" />,
    input: { query: 'crm team pricing', limit: 3, after: '2026-01-01' },
    output: [
      { title: 'Northwind pricing', price: 12 },
      { title: 'Acme plans', price: 18 },
    ],
    takes: 1.4,
  },
  {
    id: 'read',
    name: 'read_page',
    summary: 'Read the Acme price list',
    icon: <FileText className="text-orange-600 dark:text-orange-400" />,
    input: { url: 'https://acme.example/plans', timeout: 8 },
    output: 'Team: $18 per person each month.\nBilled yearly, up to 50 people.',
    error: 'acme.example did not answer within 8 seconds.',
    takes: 2.6,
  },
  {
    id: 'table',
    name: 'write_table',
    summary: 'Put both plans side by side',
    icon: <Table2 className="text-emerald-600 dark:text-emerald-400" />,
    input: { file: 'plans.csv', rows: 2 },
    output: { saved: true, bytes: 214 },
    takes: 1.1,
  },
];

const long: readonly Tool[] = [
  {
    id: 'long',
    name: 'company_knowledge_base__search_documents_with_filters_v2',
    summary:
      'Look through every contract, invoice and message of the last four years for places that mention a price change without a date',
    icon: <Search className="text-[#3a62b8] dark:text-[#8fb0f2]" />,
    input: {
      path: '/Volumes/Shared/Legal/Contracts/2021-2024/Final/Final-2/really-final-please-use-this-one.pdf',
      question: 'Which contracts change the price, by how much, and who agreed to it? '.repeat(4),
      filters: { years: [2021, 2022, 2023, 2024], languages: ['en', 'de', 'hi'] },
    },
    output: Array.from({ length: 60 }, (_, at) => ({ contract: `C-${1000 + at}`, change: at / 2 })),
    error:
      'The search stopped at document 18,204 of 96,113, because the server that holds the contracts from 2022 closed the connection three times in a row.',
    takes: 2.2,
  },
];

const many: readonly Tool[] = Array.from({ length: 60 }, (_, at) => ({
  id: `file-${at}`,
  name: 'read_file',
  summary: `src/pages/page-${at + 1}.tsx`,
  icon: <FileText className="text-orange-600 dark:text-orange-400" />,
  input: { path: `src/pages/page-${at + 1}.tsx` },
  output: `export const page = ${at + 1};`,
  takes: 0.12,
  ...(at === 29 && { error: 'This file does not exist.' }),
}));

export const sets = { usual, long, many } as const;
export type SetName = keyof typeof sets;

export const asks: Readonly<Record<SetName, string>> = {
  usual: 'Compare two CRM plans for our team.',
  long: 'Which contracts change their price?',
  many: 'Read all pages of the site.',
};
