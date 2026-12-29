import { expect, it } from 'vitest';
import { changes, MAX_RADIUS, swatches } from './workflow.content';

it('changes only the value it says it changes', () => {
  changes.forEach((change, index) => {
    const before = changes.at(index - 1);
    const same = change.edits === 'color' ? 'radius' : 'color';
    expect(change[same]).toBe(before?.[same]);
  });
});

it('only uses colors and sizes that the controls can show', () => {
  for (const { color, radius } of changes) {
    expect(swatches).toContain(color);
    expect(radius).toBeLessThanOrEqual(MAX_RADIUS);
  }
});
