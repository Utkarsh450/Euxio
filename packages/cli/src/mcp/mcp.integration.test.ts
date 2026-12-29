import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/client';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { afterEach, beforeAll, beforeEach, expect, it } from 'vitest';
import { buildLibrary } from '../../tests/build-library.ts';
import { makeServer } from './mcp.server.ts';

let app: string;
let client: Client;

beforeAll(buildLibrary, 60_000);
beforeEach(async () => {
  app = await mkdtemp(path.join(tmpdir(), 'mcp-'));
  await mkdir(path.join(app, 'src'));
  await writeFile(path.join(app, 'package.json'), '{"dependencies":{"react":"^19.0.0"}}');
  await writeFile(path.join(app, 'src/index.css'), "@import 'tailwindcss';\n");
  const [ours, theirs] = InMemoryTransport.createLinkedPair();
  await makeServer({ command: 'ours', version: '1.2.3', install: false }).connect(ours);
  client = new Client({ name: 'test', version: '1.0.0' });
  await client.connect(theirs);
});
afterEach(async () => {
  await client.close();
  await rm(app, { recursive: true, force: true });
});

async function use(name: string, input: Record<string, unknown>) {
  const { content, isError = false } = await client.callTool({ name, arguments: input });
  const text = content.map((part) => (part.type === 'text' ? part.text : '')).join('');
  return { text, isError };
}

it('tells agents which tools only read', async () => {
  const { tools } = await client.listTools();
  expect(tools.map(({ name, annotations }) => [name, annotations?.readOnlyHint])).toEqual([
    ['search_components', true],
    ['read_component', true],
    ['add_components', false],
  ]);
});

it('finds a component, explains it and adds it', async () => {
  const found = await use('search_components', { query: 'approve a risky agent step', limit: 3 });
  expect(found.text).toMatch(/^3 of \d+ components:\n- agent-approval: /);
  const guide = await use('read_component', { name: 'agent-approval' });
  expect(guide.text).toContain('| `onApprove` | `() => void` | required |');
  const added = await use('add_components', { names: ['agent-approval'], project: app });
  expect(added.text).toContain('✔ agent-approval is in src/components/agent-approval');
  expect(existsSync(path.join(app, 'src/components/agent-approval/index.ts'))).toBe(true);
});

it('adds two at once without mixing them up', async () => {
  const both = await Promise.all(
    ['dock', 'agent-plan'].map(async (name) =>
      use('add_components', { names: [name], project: app }),
    ),
  );
  expect(both.map(({ isError }) => isError)).toEqual([false, false]);
  expect(existsSync(path.join(app, 'src/components/dock'))).toBe(true);
  expect(existsSync(path.join(app, 'src/components/agent-plan'))).toBe(true);
});

it('only says what would happen in a dry run', async () => {
  const { text } = await use('add_components', { names: ['dock'], project: app, dryRun: true });
  expect(text).toContain('Would write src/components/dock/index.ts');
  expect(existsSync(path.join(app, 'src/components'))).toBe(false);
});

it('explains mistakes, so an agent can correct them', async () => {
  expect(await use('read_component', { name: 'agent-aproval' })).toEqual({
    text: 'There is no component called "agent-aproval". Did you mean "agent-approval"?',
    isError: true,
  });
  expect((await use('read_component', { name: '../package' })).isError).toBe(true);
  for (const project of ['src', path.join(app, 'missing')]) {
    // oxlint-disable-next-line no-await-in-loop -- one after the other reads better in a failure
    const { text, isError } = await use('add_components', { names: ['dock'], project });
    expect([text, isError]).toEqual(['There is no such project folder. Give its full path.', true]);
  }
});
