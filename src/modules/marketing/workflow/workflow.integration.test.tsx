import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Workflow } from './workflow.component';

describe('Workflow', () => {
  it('pauses the agents', async () => {
    render(<Workflow />, { wrapper: MemoryRouter });
    await userEvent.click(screen.getByRole('button', { name: 'Pause agent animation' }));
    expect(screen.getByRole('button', { name: 'Play agent animation' })).toBeVisible();
  });

  it('leads to the page that connects an agent', () => {
    render(<Workflow />, { wrapper: MemoryRouter });
    expect(screen.getByRole('link', { name: 'Connect your agent' })).toHaveAttribute(
      'href',
      '/mcp',
    );
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = render(<Workflow />, { wrapper: MemoryRouter });
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
