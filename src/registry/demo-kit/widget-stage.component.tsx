import { useState, type CSSProperties, type ReactNode } from 'react';
import type { WidgetTone } from '@/registry/core/widget';
import { ChoiceSetting } from './choice-setting.component';
import { useDemoTicks } from './demo-ticks.hook';
import { DemoStage } from './demo-stage.component';
import { RangeSetting } from './range-setting.component';
import { tintClass, tints, tones, type Tint } from './widget-look';

interface WidgetStageProps {
  name: string;
  /** A small widget is half as wide as a wide one. */
  size: 'small' | 'wide';
  tone?: WidgetTone;
  settings?: ReactNode;
  /** What can't change: pills and circles have no corners, and some have no color of their own. */
  fixed?: readonly ('corners' | 'accent')[];
  /** Makes up new data every so many milliseconds, while people can see it. */
  every?: number;
  onTick?: () => void;
  children: (tone: WidgetTone) => ReactNode;
}

const nothing = () => {};

/** The frame around a widget demo. */
export function WidgetStage({
  name,
  size,
  tone = 'ink',
  settings,
  fixed = [],
  every = 1000,
  onTick = nothing,
  children,
}: WidgetStageProps) {
  const [chosen, setChosen] = useState<WidgetTone>(tone);
  const [tint, setTint] = useState<Tint>('own');
  const [corners, setCorners] = useState(30);
  const [scale, setScale] = useState(100);
  const place = useDemoTicks(every, onTick);
  const look = { '--widget-radius': `${corners}px`, scale: scale / 100 } as CSSProperties;
  return (
    <DemoStage
      name={name}
      enlarge="center"
      settings={
        <>
          {settings}
          <ChoiceSetting label="Color" options={tones} value={chosen} onChange={setChosen} />
          {!fixed.includes('accent') && (
            <ChoiceSetting label="Accent" options={tints} value={tint} onChange={setTint} />
          )}
          {!fixed.includes('corners') && (
            <RangeSetting
              label="Corners"
              min={8}
              max={44}
              step={2}
              unit=" px"
              value={corners}
              onChange={setCorners}
            />
          )}
          <RangeSetting
            label="Size"
            min={60}
            max={120}
            step={5}
            unit="%"
            value={scale}
            onChange={setScale}
          />
        </>
      }
    >
      <div
        ref={place}
        style={look}
        className={`${size === 'small' ? 'w-40' : 'w-80 max-w-full'} ${tintClass[tint] ?? ''}`}
      >
        {children(chosen)}
      </div>
    </DemoStage>
  );
}
