import { expect, it } from 'vitest';
import { placeLabel } from './inspirations.place';

it.each([
  ['https://x.com/ada', 'More on X'],
  ['https://www.linkedin.com/in/ada', 'More on LinkedIn'],
  ['https://ada.design', 'Visit their site'],
  // Only looks like one we know.
  ['https://notx.com', 'Visit their site'],
  ['nothing', 'Visit their site'],
])('says where %s leads', (address, label) => {
  expect(placeLabel(address)).toBe(label);
});
