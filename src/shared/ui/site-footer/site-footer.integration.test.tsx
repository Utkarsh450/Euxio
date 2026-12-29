import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { SiteFooter } from './site-footer.component';

it('groups links and accepts a button among them', async () => {
  const groups = [
    { title: 'Site', items: [{ label: 'Home', to: '/' }] },
    {
      title: 'Legal',
      items: [{ label: 'Settings', element: <button type="button">Open</button> }],
    },
  ];
  const { container } = render(
    <SiteFooter groups={groups} social={<a href="/code">Code</a>} note="A note" />,
    { wrapper: MemoryRouter },
  );
  expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
  expect(screen.getByRole('button', { name: 'Open' })).toBeVisible();
  expect(screen.getByRole('link', { name: 'Code' })).toBeVisible();
  expect(screen.getByText('A note')).toBeVisible();
  expect((await axe.run(container)).violations).toEqual([]);
});
