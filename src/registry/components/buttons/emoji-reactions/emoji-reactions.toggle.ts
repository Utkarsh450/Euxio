import type { EmojiChoice, EmojiReaction } from './emoji-reactions.types';

/** Returns the list after the current person taps an emoji. Empty reactions disappear. */
export function toggleReaction(
  reactions: readonly EmojiReaction[],
  { emoji, label }: EmojiChoice,
): readonly EmojiReaction[] {
  if (!reactions.some((reaction) => reaction.emoji === emoji)) {
    return [...reactions, { emoji, label, count: 1, mine: true }];
  }
  return reactions
    .map((reaction) =>
      reaction.emoji === emoji
        ? { ...reaction, mine: !reaction.mine, count: reaction.count + (reaction.mine ? -1 : 1) }
        : reaction,
    )
    .filter(({ count }) => count > 0);
}
