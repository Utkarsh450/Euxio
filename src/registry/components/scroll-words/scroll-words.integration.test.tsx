import { render } from '@testing-library/react';
import axe from 'axe-core';
import { expect, it } from 'vitest';
import { ScrollWords } from './scroll-words.component';

it('is one readable paragraph, whatever has been scrolled', async () => {
  const { container } = render(
    <ScrollWords id="story">{'We kept  taking\nthings away'}</ScrollWords>,
  );
  expect(container.firstChild).toHaveAttribute('id', 'story');
  expect(container.firstChild).toHaveTextContent('We kept taking things away');
  expect(container.querySelectorAll('p > span')).toHaveLength(5);
  expect((await axe.run(container)).violations).toEqual([]);
});
