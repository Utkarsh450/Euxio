import { ImagePlus } from 'lucide-react';
import { useId, useState } from 'react';
import { Problem } from '@/shared/ui/text-field';
import { requestsStyles as styles } from './requests.styles';
import type { ReadyPicture } from './requests.types';

interface PictureFieldProps {
  picture: ReadyPicture | null;
  problem: string | undefined;
  busy: boolean;
  onChoose: (file: File | undefined) => void;
}

/** Choose a picture or a video, or drop one on it: the input covers all of it, and browsers do the rest. */
export function PictureField({ picture, problem, busy, onChoose }: PictureFieldProps) {
  const id = useId();
  const [over, setOver] = useState(false);
  return (
    <div>
      <label data-over={over || undefined} className={styles.drop}>
        <input
          type="file"
          name="picture"
          accept="image/png,image/jpeg,image/webp,video/mp4,video/quicktime,video/webm"
          aria-label="Picture or video of the design"
          aria-invalid={problem !== undefined}
          aria-describedby={problem && `${id}-problem`}
          onChange={(event) => {
            onChoose(event.target.files?.[0]);
            // The same file can be chosen again after a mistake.
            event.target.value = '';
          }}
          onDragEnter={() => setOver(true)}
          onDragLeave={() => setOver(false)}
          onDrop={() => setOver(false)}
          className={styles.file}
        />
        <span data-busy={busy || undefined} className={styles.thumb}>
          {picture ? (
            <img alt="What you chose" src={picture.preview} className={styles.chosen} />
          ) : (
            <ImagePlus aria-hidden className="size-6" />
          )}
        </span>
        <span className={styles.dropText}>
          <span className={styles.dropTitle}>
            {picture ? 'Looks good' : 'Add a picture or video'}
          </span>
          {picture
            ? 'Choose another, or drop it here.'
            : 'We shrink pictures to under 200 KB. Videos: up to 30 seconds and 8 MB.'}
        </span>
      </label>
      <Problem id={`${id}-problem`} text={problem} />
    </div>
  );
}
