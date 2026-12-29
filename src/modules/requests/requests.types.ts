export interface Draft {
  title: string;
  url: string;
  idea: string;
  /** A person or a studio, and where to find them. The address may be empty. */
  maker: string;
  makerUrl: string;
  mayShow: boolean;
}

export type Field = keyof Draft | 'picture';
export type Problems = Partial<Record<Field, string>>;

export interface ReadyPicture {
  type: 'image/webp' | 'image/jpeg';
  /** Base64, without anything in front. */
  data: string;
  /** To show it on this page. */
  preview: string;
}

export interface OwnRequest {
  slug: string;
  title: string;
  status: 'pending' | 'approved' | 'declined';
  reason: string | null;
}

export interface WaitingRequest {
  slug: string;
  title: string;
  url: string;
  idea: string;
  by: string;
  byUrl: string | null;
}
