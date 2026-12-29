import { ArrowUpRight, CodeXml, Eye } from 'lucide-react';
import { useId, useState } from 'react';
import { SeasonCap } from '@/modules/seasons';
import { SlideToConfirm } from '@/registry/components/slide-to-confirm';
import { featured, palettes, usageCode } from './install.content';
import { installStyles as styles, paletteBackground } from './install.styles';
import type { PaletteName } from './install.types';

const pretendToPay = () => new Promise<void>((resolve) => setTimeout(resolve, 1200));

export function InstallPreview() {
  const group = useId();
  const [palette, setPalette] = useState<PaletteName>('ember');
  const [showCode, setShowCode] = useState(false);
  const ToggleIcon = showCode ? Eye : CodeXml;

  return (
    <div className={styles.preview}>
      <SeasonCap />
      <div className={styles.stage}>
        {palettes.map(({ value }) => (
          <div
            key={value}
            aria-hidden
            data-shown={palette === value ? '' : undefined}
            className={styles.light}
            style={{ background: paletteBackground[value] }}
          />
        ))}
        <div aria-hidden className={styles.grain} />
        {showCode ? (
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- lets the keyboard scroll long code
          <pre tabIndex={0} className={styles.code}>
            <code>{usageCode}</code>
          </pre>
        ) : (
          <SlideToConfirm
            label="Slide to pay $80"
            pendingLabel="Paying"
            successLabel="Paid"
            resetAfter={2200}
            onConfirm={pretendToPay}
          />
        )}
      </div>
      <div className={styles.bar}>
        <a href={`#${featured.slug}`} className={styles.name}>
          {featured.name} <ArrowUpRight aria-hidden className={styles.arrowUp} />
        </a>
        <fieldset className={styles.swatches}>
          <legend className="sr-only">Background</legend>
          {palettes.map(({ value, label }) => (
            <label key={value} title={label} className={styles.swatch}>
              <input
                type="radio"
                name={group}
                value={value}
                checked={palette === value}
                onChange={() => setPalette(value)}
                className={styles.swatchInput}
              />
              <span
                aria-hidden
                className={styles.swatchDot}
                style={{ background: paletteBackground[value] }}
              />
              <span className="sr-only">{label}</span>
            </label>
          ))}
        </fieldset>
        <button type="button" onClick={() => setShowCode(!showCode)} className={styles.codeToggle}>
          <ToggleIcon aria-hidden className={styles.tabIcon} />
          {showCode ? 'Preview' : 'Code'}
        </button>
      </div>
    </div>
  );
}
