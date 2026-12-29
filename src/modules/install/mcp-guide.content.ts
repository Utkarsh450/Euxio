import { siteConfig } from '@/shared/config/site.config';

const { packageName } = siteConfig;
/** How our server is called inside the agents. */
const name = 'euxio';
const start = `npx -y ${packageName} mcp`;
const file = JSON.stringify(
  { mcpServers: { [name]: { command: 'npx', args: ['-y', packageName, 'mcp'] } } },
  null,
  2,
);

export interface AgentSetup {
  agent: string;
  where: string;
  code: string;
}

export const agentSetups: readonly AgentSetup[] = [
  {
    agent: 'Claude Code',
    where: 'Run this in your project.',
    code: `claude mcp add ${name} -- ${start}`,
  },
  { agent: 'Cursor', where: 'Put this in .cursor/mcp.json.', code: file },
  { agent: 'Codex', where: 'Run this once.', code: `codex mcp add ${name} -- ${start}` },
  { agent: 'VS Code', where: 'Put this in .mcp.json, next to your package.json.', code: file },
];

export const agentTools = [
  { command: 'search_components', text: 'Finds components by what they should do' },
  { command: 'read_component', text: 'Shows an example, every prop with its type, and the files' },
  {
    command: 'add_components',
    text: 'Copies them into your project and installs their packages. Files you changed stay as they are',
  },
] as const;

export const agentPrompts = [
  'Add a card where people approve what the agent wants to do.',
  'Which components show the steps of a running agent?',
  'Add an upload with progress, and connect it to our API.',
] as const;
