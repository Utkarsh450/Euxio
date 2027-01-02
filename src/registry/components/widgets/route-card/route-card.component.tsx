import { ArrowUp, CornerUpLeft, CornerUpRight, Flag, Navigation, Route } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMemo, useRef, useState } from 'react';
import { RollingNumber } from '@/registry/core/rolling-number';
import { playSound } from '@/registry/core/sound';
import { useStage } from '@/registry/core/stage-loop';
import { cn } from '@/registry/core/utils';
import { createMap } from './route-card.engine';
import type { RouteCardProps } from './route-card.types';
import { pointsOf, roundly, stepsFrom } from './route-card.way';

const icons = { left: CornerUpLeft, right: CornerUpRight, straight: ArrowUp, arrive: Flag };
const spoken = {
  left: 'Turn left',
  right: 'Turn right',
  straight: 'Go straight on',
  arrive: 'You arrive',
};
const none: NonNullable<RouteCardProps['streets']> = [];

/** Turn by turn. Give it the way and how far you are, and it says what comes next. */
export function RouteCard({
  start,
  legs,
  travelled,
  streets = none,
  minutes,
  arrival,
  onEnd,
  endLabel = 'End',
  className,
  ...props
}: RouteCardProps) {
  const host = useRef<HTMLDivElement>(null);
  const points = useMemo(() => pointsOf(start, legs), [start, legs]);
  const [isWhole, setIsWhole] = useState(false);
  const settings = useMemo(
    () => ({ points, streets, travelled, isWhole }),
    [points, streets, travelled, isWhole],
  );
  useStage(host, createMap, settings);
  const [next, then] = stepsFrom(start, legs, travelled);
  const Icon = icons[next.turn];
  const Then = then ? icons[then.turn] : null;
  const meters = roundly(next.distance);
  const change = `${next.turn} ${next.street}`;

  return (
    <section
      aria-label="Directions"
      {...props}
      className={cn(
        'w-full max-w-84 overflow-hidden rounded-3xl bg-card text-card-foreground shadow-[0_0_0_1px_rgb(0_0_0/0.05),0_24px_48px_-28px_rgb(0_0_0/0.4)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.06)]',
        className,
      )}
    >
      <div className="flex items-center gap-3 p-4 pb-3.5">
        <span className="relative flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-foreground text-background">
          <AnimatePresence initial={false}>
            <motion.span
              key={change}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              transition={{ type: 'spring', visualDuration: 0.35, bounce: 0.2 }}
              className="absolute"
            >
              <Icon aria-hidden className="size-7" strokeWidth={2.4} />
            </motion.span>
          </AnimatePresence>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-2xl leading-7 font-semibold tracking-tight tabular-nums">
            <RollingNumber value={meters} /> m
          </p>
          <span className="grid text-sm text-muted-foreground *:col-start-1 *:row-start-1 *:truncate">
            <AnimatePresence initial={false}>
              <motion.span
                key={change}
                initial={{ y: 8, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -8, opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                {next.street}
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
        {Then && (
          <span className="flex items-center gap-1.5 self-start pt-1 text-sm text-muted-foreground">
            then <Then aria-hidden className="size-4" />
          </span>
        )}
      </div>
      <div className="relative mx-2 h-64 overflow-hidden rounded-2xl bg-foreground/5 dark:bg-black/45">
        <div
          ref={host}
          aria-hidden
          className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
        />
        <button
          type="button"
          aria-label="Show the whole way"
          aria-pressed={isWhole}
          onClick={() => {
            playSound(isWhole ? 'off' : 'on');
            setIsWhole(!isWhole);
          }}
          className="absolute right-2.5 bottom-2.5 flex size-11 cursor-pointer items-center justify-center rounded-full bg-card text-foreground shadow-[0_2px_10px_rgb(0_0_0/0.2)] transition duration-150 outline-none focus-visible:outline-2 focus-visible:outline-ring active:scale-92 *:[svg]:size-5"
        >
          {isWhole ? <Navigation aria-hidden /> : <Route aria-hidden />}
        </button>
      </div>
      <div className="flex items-center gap-2 p-4 pt-3.5 text-sm">
        <span className="font-semibold tabular-nums">
          <RollingNumber value={minutes} /> min
        </span>
        <span className="text-muted-foreground">there at {arrival}</span>
        {onEnd && (
          <button
            type="button"
            onClick={onEnd}
            className="ml-auto h-10 cursor-pointer rounded-full bg-foreground/8 px-5 font-medium transition duration-150 outline-none hover:bg-foreground/13 focus-visible:outline-2 focus-visible:outline-ring active:scale-96"
          >
            {endLabel}
          </button>
        )}
      </div>
      {/* Once for each turn, and not for each meter. */}
      <output className="sr-only">
        {spoken[next.turn]}, {next.street}
      </output>
    </section>
  );
}
