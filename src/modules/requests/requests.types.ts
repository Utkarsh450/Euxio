export interface Draft {
  title: string;
  /** A person or a studio, and where to find them. The address may be empty. */
  maker: string;
  makerUrl: string;
  mayShow: boolean;
}

export type Field = keyof Draft | 'picture';
export type Problems = Partial<Record<Field, string>>;

export interface ReadyVideo {
  type: 'video/mp4' | 'video/webm';
  data: string;
  preview: string;
}

export interface ReadyPicture {
  type: 'image/webp' | 'image/jpeg';
  /** Base64, without anything in front. */
  data: string;
  /** To show it on this page. */
  preview: string;
  /** When it is the first look of a video. */
  video?: ReadyVideo;
}

export interface WaitingRequest {
  slug: string;
  title: string;
  url: string | null;
  idea: string | null;
  by: string;
  byUrl: string | null;
  hasVideo: boolean;
}
