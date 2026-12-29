import { cursorLink, quoted } from './install.command';
import type { InstallOption } from './install.types';

interface AgentTask {
  /** What the coding agent does after running the command. */
  task: string;
  agentResults: readonly string[];
}

/** The ways to add a component: the command itself, or a prompt for a coding agent. */
export function installOptions(
  command: string,
  { task, agentResults }: AgentTask,
): readonly InstallOption[] {
  const text = `Run "${command}". ${task}`;
  const agent = { text, results: agentResults };
  return [
    {
      value: 'terminal',
      label: 'Terminal',
      text: command,
      results: ['Copies the source into your project', 'Adds the packages it needs'],
    },
    { value: 'claude', label: 'Claude Code', ...agent, start: `claude ${quoted(text)}` },
    { value: 'cursor', label: 'Cursor', ...agent, link: cursorLink(text) },
    { value: 'codex', label: 'Codex', ...agent, start: `codex ${quoted(text)}` },
  ];
}

export const taskFor = (name: string): AgentTask => ({
  task: `Then use the ${name} component where it fits in my project, with my own data.`,
  agentResults: [`Adds ${name} to your project`, 'Puts it where it fits'],
});
