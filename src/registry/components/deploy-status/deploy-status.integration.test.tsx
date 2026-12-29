import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { DeployStatus } from './deploy-status.component';

it('says in words how every step is doing', async () => {
  const { container } = render(
    <DeployStatus
      version="v2"
      target="Production"
      steps={[
        { id: 'a', label: 'Build', state: 'done', seconds: 12 },
        { id: 'b', label: 'Test', state: 'failed', seconds: 3 },
        { id: 'c', label: 'Ship', state: 'waiting' },
      ]}
    />,
  );
  const [build, test, ship] = screen.getAllByRole('listitem');
  expect(build).toHaveTextContent('BuildDone12s');
  expect(test).toHaveTextContent('TestFailed3s');
  expect(ship).toHaveTextContent('ShipWaiting–');
  expect(screen.getByText('failed')).toBeInTheDocument();
  expect((await axe.run(container)).violations).toEqual([]);
});
