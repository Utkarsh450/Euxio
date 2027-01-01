import type { ComponentPropsWithoutRef } from 'react';

/** How a picture comes in. All of them begin where it was dropped. */
export type ArrivalName = 'pixels' | 'ink' | 'weave' | 'ripple' | 'mosaic';

export interface DroppedPicture {
  src: string;
  /** What is on it. For a file of the visitor this is its name. */
  alt: string;
}

export interface PictureDropProps extends Omit<
  ComponentPropsWithoutRef<'section'>,
  'children' | 'onChange'
> {
  /** What the picture is for, for example "Cover". */
  label: string;
  value: DroppedPicture | null;
  /** With the file when it came from the visitor. Its address lasts while it is the value. */
  onValueChange: (value: DroppedPicture | null, file?: File) => void;
  arrival?: ArrivalName;
  /** Ready pictures below, to click or to drag in. */
  picks?: readonly DroppedPicture[];
  /** Bytes. Larger files are refused with a message. */
  maxSize?: number;
}
