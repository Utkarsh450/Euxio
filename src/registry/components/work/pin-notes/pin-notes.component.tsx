import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import type { Box } from '@/registry/core/box';
import { useCopy } from '@/registry/core/copy';
import { instant, springy } from '@/registry/core/motion';
import { findPart, useParts } from '@/registry/core/parts';
import { cn } from '@/registry/core/utils';
import { Bar } from './pin-notes.bar';
import { usePinNotes } from './pin-notes.hook';
import { promptOf } from './pin-notes.logic';
import { Note } from './pin-notes.note';
import { pinNotesStyles as styles } from './pin-notes.styles';
import type { PinNotesProps } from './pin-notes.types';

const boxStyle = ({ x, y, width, height }: Box) => ({
  left: x,
  top: y,
  width,
  height,
});

/** Put it around any design. Choose a part, say what should change, and copy it all as one prompt. */
export function PinNotes({
  children,
  label,
  pins,
  onPinsChange,
  onPrompt,
  className,
  ...props
}: PinNotesProps) {
  const frame = useRef<HTMLDivElement>(null);
  const { parts, room } = useParts(frame, 'data-pin');
  const notes = usePinNotes({ pins, onPinsChange });
  const { state, copy } = useCopy(onPrompt);
  const still = useReducedMotion() ?? false;
  const boxOf = (name: string) => parts.find((part) => part.name === name)?.box;

  const isNew = notes.open !== null && !pins.some(({ target }) => target === notes.open);
  const shown = isNew && notes.open ? [...pins, { target: notes.open, note: '' }] : pins;
  const active = notes.open === null ? undefined : boxOf(notes.open);

  const takeAll = () =>
    copy(
      promptOf(label, pins, (name) => {
        const part = findPart(frame.current, 'data-pin', name);
        const box = boxOf(name);
        return part && box ? { ...box, text: part.innerText ?? '' } : null;
      }),
    );

  return (
    <section {...props} aria-label={`Notes for ${label}`} className={cn(styles.root, className)}>
      <div className={styles.frame}>
        <div ref={frame} inert={notes.picking}>
          {children}
        </div>
        <div ref={notes.layer} className={styles.layer}>
          {notes.picking && (
            // A press beside every part stops choosing. The keyboard has Escape for it.
            // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
            <div onClick={notes.stop} className={styles.shield} />
          )}
          {notes.picking &&
            parts.map(({ name, box }) => (
              <button
                key={name}
                type="button"
                aria-label={`Pin ${name}`}
                onClick={() => notes.choose(name)}
                style={boxStyle(box)}
                className={cn(styles.part, 'z-10')}
              >
                <span aria-hidden className={styles.partName}>
                  {name}
                </span>
              </button>
            ))}
          {active && <div aria-hidden style={boxStyle(active)} className={styles.active} />}
          <AnimatePresence initial={false}>
            {shown.map(({ target }, at) => {
              const box = boxOf(target);
              return (
                box && (
                  <motion.button
                    key={target}
                    type="button"
                    data-number={target}
                    aria-label={`Note ${at + 1}, ${target}`}
                    aria-expanded={notes.open === target}
                    initial={{ scale: still ? 1 : 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: still ? 1 : 0, opacity: 0 }}
                    transition={still ? instant : springy}
                    onClick={() => notes.choose(target)}
                    style={{ left: box.x + box.width, top: box.y, transformOrigin: 'left bottom' }}
                    className={styles.pin}
                  >
                    {at + 1}
                  </motion.button>
                )
              );
            })}
          </AnimatePresence>
          <AnimatePresence>
            {notes.open !== null && active && (
              <Note
                key={notes.turn}
                target={notes.open}
                start={pins.find(({ target }) => target === notes.open)?.note ?? ''}
                part={active}
                room={room}
                onClose={(text, focus) => {
                  if (notes.open !== null) notes.close(notes.open, text, focus);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
      <Bar
        add={notes.add}
        count={pins.length}
        picking={notes.picking}
        copied={state}
        onPick={notes.togglePicking}
        onCopy={() => void takeAll()}
      />
    </section>
  );
}
