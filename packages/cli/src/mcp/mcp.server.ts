import { stat } from 'node:fs/promises';
import path from 'node:path';
import { McpServer, type CallToolResult } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { add } from '../add.command.ts';
import { frameworks } from '../framework.ts';
import { checkNames, readGuide, readIndex } from '../library.ts';
import { Problem } from '../problem.ts';
import { search } from './mcp.search.ts';

const answer = (text: string): CallToolResult => ({ content: [{ type: 'text', text }] });

/** Agents read the hint too, so they can solve it themselves. */
async function solvable(work: () => Promise<CallToolResult>): Promise<CallToolResult> {
  try {
    return await work();
  } catch (error) {
    if (!(error instanceof Problem)) throw error;
    return { ...answer(`${error.message} ${error.hint}`), isError: true };
  }
}

const isFolder = async (place: string) =>
  stat(place).then(
    (found) => found.isDirectory(),
    () => false,
  );

const name = z.string().min(1).max(80);

interface ServerOptions {
  /** The name of our package, for the instructions. */
  command: string;
  version: string;
  /** Off in tests, which have no use for the packages. */
  install?: boolean;
}

/** Lets a coding agent find, read and add our components. Everything it reads is inside this package. */
export function makeServer({ command, version, install = true }: ServerOptions): McpServer {
  const server = new McpServer(
    { name: command, version },
    {
      instructions:
        'React components with their loading, empty, error and success states built in, strongest for apps where AI agents work and people approve. Search first, read a component before you use it, then add it to the project. The project owns the code afterwards.',
    },
  );
  // Two at once would write to the same package.json.
  let last: Promise<unknown> = Promise.resolve();

  server.registerTool(
    'search_components',
    {
      title: 'Search components',
      description:
        'Finds components by what they do, for example "approve an agent step" or "file upload". Without a query it lists the library.',
      inputSchema: z.object({
        query: z.string().max(200).default('').describe('What the component should do'),
        limit: z.number().int().min(1).max(200).default(12),
      }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ query, limit }) => {
      const entries = await readIndex();
      const found = search(entries, query, limit);
      if (found.length === 0) {
        return answer('Nothing matches. Try fewer or simpler words, or leave the query out.');
      }
      const lines = found.map((entry) => `- ${entry.name}: ${entry.title}. ${entry.description}`);
      return answer(`${found.length} of ${entries.length} components:\n${lines.join('\n')}`);
    },
  );

  server.registerTool(
    'read_component',
    {
      title: 'Read a component',
      description:
        'Shows how to use one component: an example, all props with their types, and its files.',
      inputSchema: z.object({ name: name.describe('The name from the search, like "agent-plan"') }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (input) =>
      solvable(async () => {
        await checkNames([input.name]);
        return answer(await readGuide(input.name));
      }),
  );

  server.registerTool(
    'add_components',
    {
      title: 'Add components',
      description:
        'Copies components into a project and installs the packages they need. Files someone changed stay as they are.',
      inputSchema: z.object({
        names: z.array(name).min(1).max(50),
        project: z.string().describe('The full path of the project folder'),
        framework: z.enum(frameworks).optional().describe('Found out by itself when left out'),
        dryRun: z.boolean().default(false).describe('Only say what would happen'),
      }),
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true },
    },
    async ({ names, project, framework, dryRun }) => {
      const work = last.then(async () =>
        solvable(async () => {
          if (!path.isAbsolute(project) || !(await isFolder(project))) {
            throw new Problem('There is no such project folder.', 'Give its full path.');
          }
          const said: string[] = [];
          await add({
            folder: project,
            names,
            all: false,
            overwrite: false,
            dryRun,
            install,
            // The normal output belongs to the protocol here.
            quiet: true,
            ...(framework && { framework }),
            say: (line) => said.push(line),
          });
          return answer(said.join('\n').trim() || 'Everything is already there.');
        }),
      );
      last = work.catch(() => {});
      return work;
    },
  );

  return server;
}
