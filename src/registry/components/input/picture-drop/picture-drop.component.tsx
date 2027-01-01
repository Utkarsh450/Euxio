import { ImagePlus } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/registry/core/utils';
import { usePictureDrop } from './picture-drop.hook';
import { Pick } from './picture-drop.pick';
import { pictureDropStyles as styles } from './picture-drop.styles';
import type { PictureDropProps } from './picture-drop.types';

const FIVE_MEGABYTES = 5_000_000;

/** A place for one picture. Drop a file, choose one, or drag in a ready one, and watch it arrive. */
export function PictureDrop({
  label,
  value,
  onValueChange,
  arrival = 'pixels',
  picks = [],
  maxSize = FIVE_MEGABYTES,
  className,
  ...props
}: PictureDropProps) {
  const id = useId();
  const [over, setOver] = useState(false);
  const drop = usePictureDrop({ value, onValueChange, arrival, maxSize });
  return (
    <section {...props} aria-labelledby={`${id}label`} className={cn(styles.root, className)}>
      <p id={`${id}label`} className={styles.label}>
        {label}
      </p>
      <div className={styles.frame}>
        {/* oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- dropping is an extra; the file field inside does the same */}
        <div
          ref={drop.box}
          data-over={over ? '' : undefined}
          aria-busy={drop.busy}
          onDragOver={(event) => {
            event.preventDefault();
            setOver(true);
          }}
          onDragLeave={(event) => {
            const next = event.relatedTarget;
            if (!(next instanceof Node && event.currentTarget.contains(next))) setOver(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setOver(false);
            drop.aim(event);
            drop.take(event.dataTransfer.files[0]);
          }}
          className={styles.box}
        >
          <input
            id={`${id}file`}
            type="file"
            accept="image/*"
            aria-label={value ? `Replace ${label}` : `Choose ${label}`}
            aria-describedby={`${id}problem`}
            onChange={({ target }) => {
              drop.take(target.files?.[0]);
              // So the same file can be chosen again.
              target.value = '';
            }}
            className={styles.input}
          />
          {!drop.shown && (
            <>
              <svg aria-hidden className={styles.dashes}>
                <rect
                  x="1"
                  y="1"
                  rx="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeDasharray="6 6"
                  style={{ width: 'calc(100% - 2px)', height: 'calc(100% - 2px)' }}
                />
              </svg>
              <label
                htmlFor={`${id}file`}
                onPointerDown={drop.aim}
                className={cn(styles.empty, drop.busy && styles.away)}
              >
                <ImagePlus aria-hidden className={styles.icon} />
                <span className={styles.title}>{over ? 'Let go' : 'Drop a picture here'}</span>
                <span className={styles.text}>or click to choose one</span>
              </label>
            </>
          )}
          {drop.shown && (
            <img
              loading="lazy"
              src={drop.shown.src}
              alt={drop.shown.alt}
              draggable={false}
              onLoad={drop.settled}
              className={styles.picture}
            />
          )}
          {value && drop.shown && (
            <div className={cn(styles.tools, drop.busy && styles.away)}>
              {/* oxlint-disable-next-line jsx-a11y/label-has-associated-control -- the field is above, and has a name of its own */}
              <label htmlFor={`${id}file`} aria-hidden className={styles.tool}>
                Replace
              </label>
              <button
                type="button"
                aria-label={`Remove ${label}`}
                onClick={() => drop.choose(null)}
                className={styles.tool}
              >
                Remove
              </button>
            </div>
          )}
        </div>
        <canvas ref={drop.canvas} aria-hidden className={styles.canvas} />
      </div>
      <p id={`${id}problem`} role="alert" className={styles.problem}>
        {drop.problem}
      </p>
      {picks.length > 0 && (
        <div className={styles.picks}>
          {picks.map((picture) => (
            <Pick
              key={picture.src}
              picture={picture}
              chosen={value?.src === picture.src}
              onMove={(spot) => setOver(drop.isOver(spot))}
              onChoose={(spot) => {
                setOver(false);
                if (spot && !drop.isOver(spot)) return;
                if (spot) drop.aim(spot);
                drop.choose(picture);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}
