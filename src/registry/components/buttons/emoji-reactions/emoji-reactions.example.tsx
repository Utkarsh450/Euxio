import { useState } from 'react';
import { EmojiReactions, toggleReaction, type EmojiReaction } from '.';

const choices = [{ emoji: '🎉', label: 'Party' }];

export function Example() {
  const [reactions, setReactions] = useState<readonly EmojiReaction[]>([
    { emoji: '🎉', label: 'Party', count: 2, mine: false },
  ]);
  return (
    <EmojiReactions
      reactions={reactions}
      choices={choices}
      onToggle={(choice) => setReactions((now) => toggleReaction(now, choice))}
    />
  );
}
