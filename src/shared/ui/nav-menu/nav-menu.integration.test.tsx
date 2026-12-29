import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NavMenu } from './nav-menu.component';

const items = [
  { label: 'Components', description: 'Ready to try', to: '/#showcase', preview: <p>A dock</p> },
  {
    label: 'MCP',
    description: 'In your agent',
    to: '/mcp',
    badge: 'Soon',
    preview: <p>An agent</p>,
  },
];

function setup() {
  render(
    <MemoryRouter>
      <NavMenu label="Products" items={items} />
      <button type="button">Outside</button>
    </MemoryRouter>,
  );
  return screen.getByRole('button', { name: 'Products' });
}

describe('NavMenu', () => {
  it('opens, and closes after choosing a link', async () => {
    const trigger = setup();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await userEvent.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(screen.getByRole('link', { name: /mcp soon/i }));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('closes with Escape and returns focus', async () => {
    const trigger = setup();
    await userEvent.click(trigger);
    await userEvent.tab();
    expect(screen.getByRole('link', { name: /components/i })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes when the pointer or focus goes elsewhere', async () => {
    const trigger = setup();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await userEvent.click(trigger);
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens on hover, and a click then keeps it open', async () => {
    const trigger = setup();
    const root = trigger.parentElement;
    if (!root) throw new Error('No menu');
    fireEvent.pointerEnter(root, { pointerType: 'mouse' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    fireEvent.click(trigger);
    fireEvent.pointerLeave(root, { pointerType: 'mouse' });
    await new Promise((resolve) => setTimeout(resolve, 260));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes a little after the pointer leaves, unless it comes back', async () => {
    const trigger = setup();
    const root = trigger.parentElement;
    if (!root) throw new Error('No menu');
    fireEvent.pointerEnter(root, { pointerType: 'mouse' });
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
    fireEvent.pointerLeave(root, { pointerType: 'mouse' });
    fireEvent.pointerEnter(root, { pointerType: 'mouse' });
    await new Promise((resolve) => setTimeout(resolve, 260));
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    fireEvent.pointerLeave(root, { pointerType: 'mouse' });
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));
  });

  it('does not open when a finger or a passing pointer touches it', async () => {
    const trigger = setup();
    const root = trigger.parentElement;
    if (!root) throw new Error('No menu');
    fireEvent.pointerEnter(root, { pointerType: 'touch' });
    fireEvent.pointerEnter(root, { pointerType: 'mouse' });
    fireEvent.pointerLeave(root, { pointerType: 'mouse' });
    await new Promise((resolve) => setTimeout(resolve, 260));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('shows the picture of the link you are at', async () => {
    await userEvent.click(setup());
    expect(screen.getByText('A dock')).toBeInTheDocument();
    await userEvent.hover(screen.getByRole('link', { name: /mcp/i }));
    expect(screen.getByText('An agent')).toBeInTheDocument();
    expect(screen.queryByText('A dock')).not.toBeInTheDocument();
  });

  it('has no automatic accessibility violations while open', async () => {
    await userEvent.click(setup());
    expect(
      (await axe.run(document.body, { rules: { region: { enabled: false } } })).violations,
    ).toEqual([]);
  });
});
