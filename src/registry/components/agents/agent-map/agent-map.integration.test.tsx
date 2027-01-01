import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { expect, it } from 'vitest';
import { AgentMap } from './agent-map.component';

function Example() {
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <AgentMap
      title="Team"
      selected={selected}
      onSelectedChange={setSelected}
      columns={[
        {
          title: 'Leads',
          nodes: [
            {
              id: 'lead',
              label: 'Planner',
              role: 'Lead',
              icon: null,
              activity: 'thinking',
              doing: 'Planning.',
            },
          ],
        },
        { title: 'Tools', nodes: [{ id: 'web', label: 'Web', role: 'Search', icon: null }] },
      ]}
      links={[{ from: 'lead', to: 'web', rate: 7 }]}
    />
  );
}

it('explains the node people choose, and lets go of it again', async () => {
  const { container } = render(<Example />);
  expect(screen.getByRole('region', { name: 'Team' })).toBeVisible();
  expect(screen.getByText('7 calls a minute')).toBeVisible();
  const planner = screen.getByRole('button', { name: 'Planner Lead' });
  await userEvent.click(planner);
  expect(planner).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByText('Planning.')).toBeVisible();
  expect(
    within(screen.getByRole('list', { name: 'Calls of Planner' })).getByRole('listitem'),
  ).toHaveTextContent('Calls Web 7 / min');
  expect((await axe.run(container)).violations).toEqual([]);
  await userEvent.click(planner);
  expect(screen.getByText(/^Choose an agent/)).toBeVisible();
});
