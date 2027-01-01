import { PreviewPicture } from '@/shared/ui/preview-picture';
import { libraryStyles as styles } from './library.styles';

/** Decorative: the same component is live, and named, further up the page. */
export function LibraryPreview({ slug }: { slug: string }) {
  return (
    <div className={styles.preview}>
      <PreviewPicture slug={slug} className={styles.picture} />
    </div>
  );
}
