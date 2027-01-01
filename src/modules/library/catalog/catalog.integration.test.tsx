import { render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { byTopic, libraryItems, ofKind } from '@/modules/library/showcase';
import { Catalog } from './catalog.component';

const setup = (address: string) =>
  render(
    <MemoryRouter initialEntries={[address]}>
      <Catalog />
    </MemoryRouter>,
  );
const cards = (container: HTMLElement) => container.querySelectorAll('section li a');

it('shows everything once, each under its category, with a way to jump there', () => {
  const { container } = setup('/components');
  expect(cards(container)).toHaveLength(libraryItems.length);
  const jumps = within(screen.getByRole('navigation', { name: 'Categories' }));
  for (const { value, label, items } of byTopic('all')) {
    const section = screen.getByRole('region', { name: label });
    expect(within(section).getAllByRole('link')).toHaveLength(items.length);
    expect(jumps.getByRole('link', { name: `${label} ${items.length}` })).toHaveAttribute(
      'href',
      `#${section.id}`,
    );
    expect(section.id).toBe(value);
  }
});

it('shows only the part you chose, and stays in it', () => {
  const { container } = setup('/components?show=blocks');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Blocks');
  expect(cards(container)).toHaveLength(ofKind('blocks').length);
  expect(screen.getByRole('link', { name: /^Huddle/ })).toHaveAttribute(
    'href',
    '/components/huddle?show=blocks',
  );
});

it('needs no way to jump with a single category, and has no accessibility violations', async () => {
  const { container } = setup('/components?show=widgets');
  expect(screen.queryByRole('navigation', { name: 'Categories' })).toBeNull();
  expect((await axe.run(container)).violations).toEqual([]);
});
