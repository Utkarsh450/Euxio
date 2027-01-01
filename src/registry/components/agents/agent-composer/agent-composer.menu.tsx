import { AtSign } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { duration, ease } from '@/registry/core/motion';
import { agentComposerStyles as styles } from './agent-composer.styles';
import type { ComposerMention } from './agent-composer.types';

interface MentionMenuProps {
  id: string;
  matches: readonly ComposerMention[];
  index: number;
  onPick: (mention: ComposerMention) => void;
  onIndexChange: (index: number) => void;
}

/** Enough for the whole list above the card. */
const ROOM = 240;

/** Who can be mentioned. The keyboard stays in the text all the time. */
export function MentionMenu(props: MentionMenuProps) {
  return <AnimatePresence>{props.matches.length > 0 && <Menu {...props} />}</AnimatePresence>;
}

function Menu({ id, matches, index, onPick, onIndexChange }: MentionMenuProps) {
  const list = useRef<HTMLDivElement>(null);
  const still = useReducedMotion() ?? false;
  const hidden = { opacity: 0, y: still ? 0 : 4 };

  // Measured when the card has its new height, and before anybody sees the list.
  useLayoutEffect(() => {
    const element = list.current;
    const card = element?.parentElement?.getBoundingClientRect();
    if (!element || !card) return;
    const below = window.innerHeight - card.bottom;
    element.toggleAttribute('data-below', card.top < ROOM && below > card.top);
  }, []);

  useEffect(() => {
    const element = list.current;
    const option = element?.children[index];
    if (!element || !(option instanceof HTMLElement)) return;
    // Only the list scrolls, not the page.
    const end = option.offsetTop + option.offsetHeight;
    if (option.offsetTop < element.scrollTop) element.scrollTop = option.offsetTop;
    else if (end > element.scrollTop + element.clientHeight)
      element.scrollTop = end - element.clientHeight;
  }, [index]);

  return (
    <motion.div
      ref={list}
      id={id}
      // For Safari, which does not scroll what cannot be focused. Tab itself picks a name.
      tabIndex={0}
      // Keeps the focus and the caret in the text.
      onPointerDown={(event) => event.preventDefault()}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a select cannot stand next to a text field
      role="listbox"
      aria-label="Mention"
      initial={hidden}
      animate={{ opacity: 1, y: 0 }}
      exit={{ ...hidden, pointerEvents: 'none' }}
      transition={{ duration: duration.feedback, ease: ease.arrive }}
      className={styles.menu}
    >
      {matches.map((mention, at) => (
        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- the text field has the focus and the keys
        <div
          key={mention.id}
          id={`${id}-${mention.id}`}
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- see above
          role="option"
          aria-selected={at === index}
          onPointerMove={() => {
            if (at !== index) onIndexChange(at);
          }}
          onClick={() => onPick(mention)}
          className={styles.option}
        >
          <span aria-hidden className={styles.optionIcon}>
            {mention.icon ?? <AtSign />}
          </span>
          <span className={styles.optionLabel}>{mention.label} </span>
          {mention.hint && <span className={styles.optionHint}>{mention.hint}</span>}
        </div>
      ))}
    </motion.div>
  );
}
