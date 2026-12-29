import { Keyboard, PenLine, Undo2 } from 'lucide-react';
import { memo, useEffect, useRef, useState, type PointerEvent } from 'react';
import { capturePointer } from '@/registry/core/pointer';
import { cn } from '@/registry/core/utils';
import { useInk } from './signature-pad.hook';
import { PAD, strokePath, toPad } from './signature-pad.ink';
import { signaturePadStyles as styles } from './signature-pad.styles';
import type { InkPoint, SignaturePadProps, Stroke } from './signature-pad.types';

function pointsFrom(event: PointerEvent<SVGSVGElement>): InkPoint[] {
  const box = event.currentTarget.getBoundingClientRect();
  // Fast pens report several places per frame. Using them all keeps curves round.
  const all = event.nativeEvent.getCoalescedEvents?.() ?? [];
  return (all.length > 0 ? all : [event.nativeEvent]).map(({ clientX, clientY, timeStamp }) =>
    toPad({ x: clientX, y: clientY, time: timeStamp }, box),
  );
}

/** Finished strokes are not worked out again while the next one is drawn. */
const Ink = memo(({ stroke, penSize }: { stroke: Stroke; penSize: number }) => (
  <path d={strokePath(stroke, penSize)} />
));
Ink.displayName = 'Ink';

/** Sign by drawing, or by typing a name. */
export function SignaturePad({
  onChange,
  label = 'Signature',
  penSize = 4,
  disabled = false,
  className,
  ...props
}: SignaturePadProps) {
  const [typing, setTyping] = useState(false);
  const [name, setName] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const ink = useInk((strokes) =>
    onChange?.(strokes.length > 0 ? { type: 'drawn', strokes } : null),
  );
  const empty = typing ? name === '' : ink.empty;

  useEffect(() => {
    if (typing) input.current?.focus();
  }, [typing]);

  function type(text: string) {
    setName(text);
    const signed = text.trim();
    onChange?.(signed ? { type: 'typed', name: signed } : null);
  }
  function clear() {
    if (empty) return;
    if (typing) {
      type('');
      input.current?.focus();
    } else ink.clear();
  }

  return (
    <div
      {...props}
      inert={disabled}
      className={cn(styles.root, disabled && styles.disabled, className)}
    >
      <div className={cn(styles.pad, typing && styles.typing)}>
        <span aria-hidden className={styles.line} />
        {typing ? (
          <input
            ref={input}
            value={name}
            aria-label={`${label}, type your name`}
            placeholder="Type your name"
            autoComplete="name"
            maxLength={40}
            onChange={(event) => type(event.target.value)}
            className={styles.input}
          />
        ) : (
          <svg
            viewBox={`0 0 ${PAD.width} ${PAD.height}`}
            role="img"
            aria-label={`${label}, ${ink.empty ? 'empty' : 'signed'}`}
            className={styles.drawing}
            onPointerDown={(event) => {
              if (event.button !== 0 || !event.isPrimary) return;
              event.preventDefault();
              capturePointer(event.currentTarget, event.pointerId);
              const [point] = pointsFrom(event);
              if (point) ink.begin(point);
            }}
            onPointerMove={(event) => {
              if (event.isPrimary) ink.extend(pointsFrom(event));
            }}
            onPointerUp={ink.end}
            onPointerCancel={ink.end}
          >
            {ink.visible.map((stroke, index) => (
              // Strokes are only added or removed at the end.
              // oxlint-disable-next-line react/no-array-index-key
              <Ink key={index} stroke={stroke} penSize={penSize} />
            ))}
          </svg>
        )}
        <span aria-hidden className={cn(styles.hint, !empty && 'opacity-0')}>
          Sign here
        </span>
      </div>
      <div className={styles.bar}>
        <button
          type="button"
          onClick={() => {
            const next = !typing;
            // Only one kind of signature counts, so switching starts again.
            if (typing) type('');
            else if (!ink.empty) ink.clear();
            setTyping(next);
          }}
          className={cn(styles.button, styles.first)}
        >
          {typing ? (
            <PenLine aria-hidden className={styles.icon} />
          ) : (
            <Keyboard aria-hidden className={styles.icon} />
          )}
          {typing ? 'Draw instead' : 'Type instead'}
        </button>
        {!typing && (
          <button
            type="button"
            aria-label="Undo"
            title="Undo"
            aria-disabled={empty}
            onClick={() => {
              if (!empty) ink.undo();
            }}
            className={styles.button}
          >
            <Undo2 aria-hidden className={styles.icon} />
          </button>
        )}
        <button type="button" aria-disabled={empty} onClick={clear} className={styles.button}>
          Clear
        </button>
      </div>
    </div>
  );
}
