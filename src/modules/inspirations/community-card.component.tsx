import { DesignCard } from './design-card.component';
import { DesignPicture } from './design-picture.component';
import { pictureUrl } from './inspirations.api';
import type { CommunityDesign } from './inspirations.types';

/** A design that someone asked us to show, with the picture they sent. */
export function CommunityCard({ design }: { design: CommunityDesign }) {
  return (
    <DesignCard
      {...design}
      picture={<DesignPicture src={pictureUrl(design.slug)} title={design.title} />}
    />
  );
}
