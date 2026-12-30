import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { expect, it, vi } from 'vitest';
import { AgentBrowser } from './agent-browser.component';

const shared = {
  agent: 'Buyer',
  address: 'shop.example',
  action: 'Picks Friday',
  pointer: { x: 20, y: 30, clicks: 1 },
};

it('keeps people out of the page until they take over', async () => {
  const onControlChange = vi.fn<(control: 'agent' | 'person') => void>();
  const page = <button type="button">Order</button>;
  const { container, rerender } = render(
    <AgentBrowser {...shared} control="agent" onControlChange={onControlChange}>
      {page}
    </AgentBrowser>,
  );
  expect(screen.getByText('Order').closest('[inert]')).not.toBeNull();
  expect(container.querySelector('[data-pointer]')).toHaveTextContent('Buyer');
  expect(screen.getByRole('status')).toHaveTextContent('Picks Friday');
  await userEvent.click(screen.getByRole('button', { name: 'Take over' }));
  expect(onControlChange).toHaveBeenCalledExactlyOnceWith('person');
  rerender(
    <AgentBrowser {...shared} control="person" onControlChange={onControlChange}>
      {page}
    </AgentBrowser>,
  );
  expect(screen.getByText('Order').closest('[inert]')).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Give back' }));
  expect(onControlChange).toHaveBeenLastCalledWith('agent');
  expect((await axe.run(container)).violations).toEqual([]);
});
