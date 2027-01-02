import { FuseButton } from '.';

const remove = () => new Promise<void>((resolve) => setTimeout(resolve, 600));

export function Example() {
  return <FuseButton label="Hold to delete" successLabel="Deleted" onConfirm={remove} />;
}
