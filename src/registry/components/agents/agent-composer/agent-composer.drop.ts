import { useRef, useState, type ClipboardEvent, type DragEvent } from 'react';
import { isWelcome } from './agent-composer.logic';

/** Takes files that are chosen, dropped or pasted, and says which ones it cannot take. */
export function useFiles(
  onAttach: ((files: File[]) => void) | undefined,
  accept: string | undefined,
) {
  const [over, setOver] = useState(false);
  const [refused, setRefused] = useState<string>();
  /** Every element inside sends its own enter and leave. */
  const depth = useRef(0);

  function take(files: Iterable<File>) {
    const all = [...files];
    const welcome = all.filter((file) => isWelcome(file, accept));
    const other = all.find((file) => !welcome.includes(file));
    setRefused(other && `${other.name} cannot be added. This kind of file does not work here.`);
    if (welcome.length > 0) onAttach?.(welcome);
  }

  const has = (event: DragEvent) => onAttach && event.dataTransfer.types.includes('Files');

  return {
    over,
    refused,
    forget: () => setRefused(undefined),
    take,
    dropProps: {
      onDragEnter: (event: DragEvent) => {
        if (!has(event)) return;
        depth.current += 1;
        setOver(true);
      },
      onDragOver: (event: DragEvent) => {
        if (has(event)) event.preventDefault();
      },
      onDragLeave: (event: DragEvent) => {
        if (!has(event)) return;
        depth.current = Math.max(0, depth.current - 1);
        if (depth.current === 0) setOver(false);
      },
      onDrop: (event: DragEvent) => {
        if (!has(event)) return;
        event.preventDefault();
        depth.current = 0;
        setOver(false);
        take(event.dataTransfer.files);
      },
      onPaste: (event: ClipboardEvent) => {
        // Text from an office program brings a picture of itself. The text is what people want.
        const { files, types } = event.clipboardData;
        if (!onAttach || files.length === 0 || types.includes('text/plain')) return;
        event.preventDefault();
        take(files);
      },
    },
  };
}
