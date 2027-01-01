import { ImageCompare } from '.';

export function Example() {
  return (
    <ImageCompare
      before={<div className="h-40 bg-muted" />}
      after={<div className="h-40 bg-primary" />}
    />
  );
}
