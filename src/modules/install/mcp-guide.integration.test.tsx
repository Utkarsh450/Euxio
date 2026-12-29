import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { siteConfig } from '@/shared/config/site.config';
import { McpGuide } from '.';

it('copies the setup of the chosen agent', async () => {
  const user = userEvent.setup();
  render(<McpGuide />);
  const command = `claude mcp add euxio -- npx -y ${siteConfig.packageName} mcp`;
  expect(screen.getByRole('region', { name: 'Setup for Claude Code' })).toHaveTextContent(command);
  await user.click(screen.getByRole('button', { name: 'Copy for Claude Code' }));
  expect(await navigator.clipboard.readText()).toBe(command);
  await user.click(screen.getByRole('button', { name: 'Copy for Cursor' }));
  expect(JSON.parse(await navigator.clipboard.readText())).toEqual({
    mcpServers: { euxio: { command: 'npx', args: ['-y', siteConfig.packageName, 'mcp'] } },
  });
});

it('has no automatic accessibility violations', async () => {
  const { container } = render(<McpGuide />);
  expect(within(container).getAllByRole('heading', { level: 3 })).toHaveLength(4);
  expect((await axe.run(container)).violations).toEqual([]);
});
