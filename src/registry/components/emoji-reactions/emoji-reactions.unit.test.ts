import { describe, expect, it } from 'vitest';
import { toggleReaction } from './emoji-reactions.toggle';

const fire = { emoji: '🔥', label: 'Fire' };

describe('toggleReaction', () => {
  it('adds a new reaction, then removes it again', () => {
    const added = toggleReaction([], fire);
    expect(added).toEqual([{ ...fire, count: 1, mine: true }]);
    expect(toggleReaction(added, fire)).toEqual([]);
  });

  it('joins and leaves an existing reaction', () => {
    const others = [{ ...fire, count: 2, mine: false }];
    const joined = toggleReaction(others, fire);
    expect(joined).toEqual([{ ...fire, count: 3, mine: true }]);
    expect(toggleReaction(joined, fire)).toEqual(others);
  });
});
