import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { SectionHeader } from './section-header.component';

it('names its section with both lines', () => {
  render(
    <section aria-labelledby="t">
      <SectionHeader id="t" lines={['One', 'Two']} text="Why" />
    </section>,
  );
  expect(screen.getByRole('region')).toHaveAccessibleName(/One\s*Two/);
  expect(screen.getByText('Why')).toBeVisible();
});
