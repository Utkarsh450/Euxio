import { Check, Copy, X } from 'lucide-react';
import { useCopy } from '@/shared/lib/use-copy';
import { BrandIcon } from '@/shared/ui/brand-icon';
import { requestsStyles as styles } from './requests.styles';
import { postUrl, shareUrl } from './requests.share';

const icons = { copied: Check, failed: X };

/** Lets people show others that their design is on the website. */
export function ShareDesign({ slug, title }: { slug: string; title: string }) {
  const { result, copy } = useCopy();
  const Icon = result ? icons[result] : Copy;
  return (
    <div className={styles.share}>
      <button
        type="button"
        onClick={() => void copy(shareUrl(slug, window.location.origin))}
        className={styles.shareButton}
      >
        <Icon aria-hidden className={styles.shareIcon} />
        Copy link <span className="sr-only">to {title}</span>
      </button>
      <a
        href={postUrl(slug, title, window.location.origin)}
        target="_blank"
        rel="noreferrer"
        className={styles.shareButton}
      >
        <BrandIcon name="x" className={styles.shareIcon} />
        Share on X<span className="sr-only">: {title} (opens in a new tab)</span>
      </a>
      <output className={result === 'failed' ? styles.reason : 'sr-only'}>
        {result === 'copied' && 'Copied'}
        {result === 'failed' && 'Couldn’t copy the link.'}
      </output>
    </div>
  );
}
