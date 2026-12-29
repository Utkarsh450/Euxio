export interface Counts {
  likes: number;
  views: number;
}

/** A design that someone asked us to show. */
export interface CommunityDesign {
  slug: string;
  title: string;
  url: string;
  idea: string;
  /** Who made it, and where to find them. */
  by: string;
  byUrl: string | null;
}

export interface DesignsPage {
  designs: readonly (CommunityDesign & Counts)[];
  next: string | null;
}
