import { Mic, Square } from 'lucide-react';
import { useCallback, useMemo, type CSSProperties } from 'react';
import type { Box } from '@/registry/core/box';
import { CanvasLayer, useCanvasEngine } from '@/registry/core/canvas-engine';
import { playSound } from '@/registry/core/sound';
import { cn } from '@/registry/core/utils';
import { createVoiceEngine } from './voice-field.engine';
import { clock } from './voice-field.hill';
import { voiceFieldStyles as styles } from './voice-field.styles';
import type { VoiceFieldProps } from './voice-field.types';
import { VoiceWords } from './voice-field.words';

/** Speak, and see that you are heard. It never opens the microphone itself: you pass the level in. */
export function VoiceField({
  level,
  text,
  listening,
  onListeningChange,
  seconds,
  color = '#4d7cdc',
  placeholder = 'Listening…',
  className,
  style,
  ...props
}: VoiceFieldProps) {
  const settings = useMemo(() => ({ level, listening }), [level, listening]);
  const { host, canvas, engine } = useCanvasEngine(createVoiceEngine, settings);
  const onWord = useCallback((place: Box) => engine.current?.fly(place), [engine]);

  return (
    <section
      aria-label="Voice input"
      {...props}
      style={{ '--voice': color, ...style } as CSSProperties}
      className={cn(styles.root, className)}
    >
      {/* A word that lands. Here, so the component needs no stylesheet of its own. */}
      <style href="voice-field" precedence="component">
        {'@keyframes voice-land{from{opacity:0}to{opacity:1}}'}
      </style>
      <div ref={host} aria-hidden className="absolute inset-0">
        <CanvasLayer canvas={canvas} className={styles.canvas} />
      </div>
      <div className={styles.head}>
        <div aria-live="polite" className={styles.text}>
          {text ? (
            <VoiceWords text={text} onWord={onWord} />
          ) : (
            <p className={styles.hint}>{listening ? placeholder : 'Press and speak'}</p>
          )}
        </div>
        <p className={styles.time}>
          <span aria-hidden className={cn(styles.light, listening && styles.on)} />
          {clock(seconds)}
        </p>
      </div>
      <button
        type="button"
        aria-label={listening ? 'Stop listening' : 'Start listening'}
        onClick={() => {
          playSound(listening ? 'off' : 'on');
          onListeningChange(!listening);
        }}
        className={styles.button}
      >
        {listening ? <Square aria-hidden className="fill-current" /> : <Mic aria-hidden />}
      </button>
    </section>
  );
}
