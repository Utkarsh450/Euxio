import { render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Inspirations } from './inspirations.component';

const setup = () =>
  render(
    <MemoryRouter>
      <Inspirations />
    </MemoryRouter>,
  );

describe('Inspirations', () => {
  it('leads to the site, and to what we built after it', () => {
    setup();
    expect(screen.getByRole('link', { name: /^Atlassian Design/ })).toHaveAttribute(
      'href',
      'https://atlassian.design',
    );
    const made = screen.getByRole('list', { name: 'Built here after Atlassian Design' });
    expect(within(made).getByRole('link', { name: 'Task board' })).toHaveAttribute(
      'href',
      '/components/task-board',
    );
    expect(screen.queryByRole('list', { name: 'Built here after HorizonX' })).toBeNull();
  });

  it('leads to the page for requests', () => {
    setup();
    expect(screen.getByRole('link', { name: 'Request a design' })).toHaveAttribute(
      'href',
      '/request',
    );
  });

  it('has no automatic accessibility violations', async () => {
    const { container } = setup();
    expect((await axe.run(container)).violations).toEqual([]);
  });
});
