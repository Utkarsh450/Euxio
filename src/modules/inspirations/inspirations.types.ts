export interface Counts {
  likes: number;
  views: number;
}

/** A design that someone asked us to show. */
export interface CommunityDesign {
  slug: string;
  title: string;
  /** Only older requests have these two. */
  url: string | null;
  idea: string | null;
  /** Who made it, and where to find them. */
  by: string;
  byUrl: string | null;
  /** The picture is then the first look of it. */
  hasVideo: boolean;
}

/** What an admin can change. */
export type DesignChange = Pick<CommunityDesign, 'title' | 'url' | 'idea' | 'by' | 'byUrl'>;

export interface DesignsPage {
  designs: readonly (CommunityDesign & Counts)[];
  next: string | null;
}
