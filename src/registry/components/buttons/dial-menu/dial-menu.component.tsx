import { Check } from 'lucide-react';
import { AnimatePresence, motion, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { useDial } from './dial-menu.hook';
import { slicePath } from './dial-menu.turn';
import type { DialItem, DialMenuProps } from './dial-menu.types';

/** From the middle to the icons, as a share of the whole. */
const RING = 0.385;

function DialButton({
  item,
  angle,
  turn,
  isTop,
  size,
  onPress,
  onStep,
}: {
  item: DialItem;
  angle: number;
  turn: MotionValue<number>;
  isTop: boolean;
  size: number;
  onPress: () => void;
  onStep: (by: number) => void;
}) {
  const at = (read: (radians: number) => number) => () =>
    read(((angle + turn.get()) * Math.PI) / 180) * size * RING;
  const x = useTransform(at(Math.sin));
  const y = useTransform(at((radians) => -Math.cos(radians)));
  return (
    <motion.button
      type="button"
      style={{ x, y }}
      aria-label={item.label}
      aria-pressed={isTop}
      tabIndex={isTop ? 0 : -1}
      data-id={item.id}
      onClick={onPress}
      onKeyDown={(event) => {
        const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!by) return;
        event.preventDefault();
        onStep(by);
      }}
      className={cn(
        'absolute top-1/2 left-1/2 -mt-5.5 -ml-5.5 flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 outline-none focus-visible:outline-2 focus-visible:outline-ring *:[svg]:size-[1.15rem]',
        isTop ? 'text-background' : 'text-foreground/65 hover:text-foreground',
      )}
    >
      {item.icon}
    </motion.button>
  );
}

/** A wheel of actions. The one at the top is chosen, and the middle runs it. */
export function DialMenu({
  items,
  onSelect,
  onActiveChange,
  label = 'Actions',
  size = 288,
  doneLabel = 'Done',
  className,
  ...props
}: DialMenuProps) {
  const root = useRef<HTMLFieldSetElement>(null);
  const [isDone, setIsDone] = useState(false);
  const dial = useDial(items.length, (index) => {
    setIsDone(false);
    const item = items[index];
    if (item) onActiveChange?.(item.id);
  });
  const active = items[dial.top] ?? items[0];
  const step = 360 / items.length;
  const ticks = useTransform(() => `rotate(${dial.turn.get()}deg)`);
  useEffect(() => {
    if (!isDone) return undefined;
    const timer = setTimeout(() => setIsDone(false), 1300);
    return () => clearTimeout(timer);
  }, [isDone]);

  return (
    <fieldset
      ref={root}
      {...props}
      aria-label={label}
      style={{ width: size, height: size }}
      className={cn(
        'relative m-0 min-w-0 shrink-0 rounded-full border-0 bg-card p-0 text-foreground shadow-[0_1px_2px_rgb(0_0_0/0.08),0_24px_48px_-20px_rgb(0_0_0/0.4),0_0_0_1px_rgb(0_0_0/0.05)] select-none dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.07),0_24px_48px_-16px_rgb(0_0_0/0.7),0_0_0_1px_rgb(255_255_255/0.04)]',
        className,
      )}
    >
      <div
        {...dial.wheel}
        className="absolute inset-0 cursor-grab touch-none rounded-full active:cursor-grabbing"
      >
        <svg aria-hidden viewBox="0 0 200 200" className="absolute inset-0 size-full">
          <path
            d={slicePath(55, 97, Math.min(step, 44))}
            className="fill-foreground stroke-foreground"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <motion.g style={{ transform: ticks, transformOrigin: '100px 100px' }}>
            {items.map(({ id }, i) => (
              <path
                key={id}
                d="M100 4.5v4"
                transform={`rotate(${(i + 0.5) * step} 100 100)`}
                className="stroke-foreground/25"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            ))}
          </motion.g>
        </svg>
        {items.map((item, i) => (
          <DialButton
            key={item.id}
            item={item}
            angle={i * step}
            turn={dial.turn}
            isTop={i === dial.top}
            size={size}
            onStep={(by) => {
              const next = (i + by + items.length) % items.length;
              dial.choose(next);
              root.current
                ?.querySelector<HTMLElement>(`[data-id="${CSS.escape(items[next]?.id ?? '')}"]`)
                ?.focus();
            }}
            onPress={() => {
              if (!dial.wasDragged()) dial.choose(i);
            }}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => {
          if (!active) return;
          playSound('success');
          setIsDone(true);
          onSelect(active.id);
        }}
        className="absolute inset-[24.5%] flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-full bg-foreground/5 transition duration-150 outline-none hover:bg-foreground/8 focus-visible:outline-2 focus-visible:outline-ring active:scale-96"
      >
        {/* Read before its name, and the name stays what people see. */}
        {!isDone && <span className="sr-only">Run: </span>}
        <AnimatePresence initial={false} mode="popLayout">
          <motion.span
            key={isDone ? 'done' : active?.id}
            initial={{ opacity: 0, y: 9, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -9, filter: 'blur(4px)' }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="flex flex-col items-center px-2 text-center"
          >
            <span className="flex items-center gap-1.5 text-[0.9375rem] font-semibold">
              {isDone && <Check aria-hidden className="size-4 text-[#1f9d61]" strokeWidth={3} />}
              {isDone ? doneLabel : active?.label}
            </span>
            {!isDone && active?.note && (
              <span className="mt-0.5 text-xs text-muted-foreground">{active.note}</span>
            )}
          </motion.span>
        </AnimatePresence>
      </button>
      <output className="sr-only">{isDone ? doneLabel : ''}</output>
    </fieldset>
  );
}
