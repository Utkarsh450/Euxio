import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import { siteConfig } from '@/shared/config/site.config';
import { SiteHeader } from '.';

it('shows the name in large letters, and it leads home', () => {
  render(<SiteHeader menu={null} links={[]} status="" search={null} controls={null} />, {
    wrapper: MemoryRouter,
  });
  const home = screen.getByRole('link', { name: siteConfig.name });
  expect(home).toHaveAttribute('href', '/');
  // The name is the logo, so no picture stands beside it.
  expect(home.querySelector('svg')).toBeNull();
});
