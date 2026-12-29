import { render } from '@testing-library/react';
import { useMemo } from 'react';
import { expect, it, vi } from 'vitest';
import { useCanvasEngine, type CanvasEngine, type EngineParts } from './canvas-engine.hook';
import { CanvasLayer } from './canvas-layer.component';

const engine = { change: vi.fn<(size: { size: number }) => void>(), destroy: vi.fn<() => void>() };
const create = vi.fn<(parts: EngineParts<{ size: number }>) => CanvasEngine<{ size: number }>>(
  () => engine,
);

function Effect({ size }: { size: number }) {
  const settings = useMemo(() => ({ size }), [size]);
  const { host, canvas } = useCanvasEngine(create, settings);
  return (
    <div ref={host}>
      <CanvasLayer canvas={canvas} />
    </div>
  );
}

it('starts one engine, passes changes on, and clears it away', () => {
  const { container, rerender, unmount } = render(<Effect size={1} />);
  expect(create).toHaveBeenCalledTimes(1);
  expect(create.mock.calls[0]?.[0]).toMatchObject({
    host: container.firstChild,
    settings: { size: 1 },
  });
  rerender(<Effect size={2} />);
  expect(create).toHaveBeenCalledTimes(1);
  expect(engine.change).toHaveBeenLastCalledWith({ size: 2 });
  unmount();
  expect(engine.destroy).toHaveBeenCalledTimes(1);
});
