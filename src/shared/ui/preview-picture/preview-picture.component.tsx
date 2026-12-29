import { previewPath } from './preview-picture.path';

const size = { width: 340, height: 255, loading: 'lazy', decoding: 'async' } as const;

/**
 * A picture of one component, decorative: its name always stands beside it.
 * Only the picture for the current theme is downloaded, once it comes near the screen.
 */
export function PreviewPicture({ slug, className }: { slug: string; className: string }) {
  return (
    <>
      <img
        alt=""
        src={previewPath(slug, 'light')}
        {...size}
        className={`${className} dark:hidden`}
      />
      <img
        alt=""
        src={previewPath(slug, 'dark')}
        {...size}
        className={`${className} hidden dark:block`}
      />
    </>
  );
}
