import { useEffect, useState } from 'react';
import { DemoStage, SelectSetting } from '@/registry/demo-kit';
import { EmojiReactions } from './emoji-reactions.component';
import { emojiReactionsMeta } from './emoji-reactions.meta';
import { toggleReaction } from './emoji-reactions.toggle';
import type { EmojiReaction } from './emoji-reactions.types';

const sets = {
  Work: [
    { emoji: '👍', label: 'Thumbs up' },
    { emoji: '🎉', label: 'Party' },
    { emoji: '👀', label: 'Looking' },
    { emoji: '🙌', label: 'Well done' },
    { emoji: '💡', label: 'Good idea' },
  ],
  Fun: [
    { emoji: '😂', label: 'Laughing' },
    { emoji: '😍', label: 'Love it' },
    { emoji: '🤯', label: 'Mind blown' },
    { emoji: '🍕', label: 'Pizza' },
    { emoji: '🦄', label: 'Unicorn' },
  ],
};
type SetName = keyof typeof sets;

const first: readonly EmojiReaction[] = [
  { emoji: '🎉', label: 'Party', count: 9, mine: false },
  { emoji: '👀', label: 'Looking', count: 2, mine: false },
];

const emojiSets: readonly { value: SetName; label: string }[] = [
  { value: 'Work', label: 'Work' },
  { value: 'Fun', label: 'Fun' },
];

export function EmojiReactionsDemo() {
  const [reactions, setReactions] = useState(first);
  const [set, setSet] = useState<SetName>('Work');
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    let step = 0;
    const timer = setInterval(() => {
      const choice = sets.Work[step % 3];
      if (choice) setReactions((now) => toggleReaction(now, choice));
      step += 1;
    }, 700);
    return () => clearInterval(timer);
  }, [playing]);

  return (
    <DemoStage
      name={emojiReactionsMeta.name}
      playing={playing}
      onPlayingChange={setPlaying}
      settings={
        <SelectSetting
          label="Emoji"
          note="Press the smiley to see them"
          options={emojiSets}
          value={set}
          onChange={setSet}
        />
      }
    >
      <div className="w-64 max-w-full">
        <p className="mb-2 rounded-[20px] bg-secondary px-4 py-3 text-secondary-foreground">
          The new dashboard is live
        </p>
        <EmojiReactions
          reactions={reactions}
          choices={sets[set]}
          onToggle={(choice) => setReactions((now) => toggleReaction(now, choice))}
        />
      </div>
    </DemoStage>
  );
}
