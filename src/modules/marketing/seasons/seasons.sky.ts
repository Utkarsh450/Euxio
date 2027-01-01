/** The snow fades in over this height, while the snow above it fades out. */
export const BLEND = 160;

/**
 * The falling snow stays on screen while the page scrolls past it. Its fade belongs to the page,
 * so it moves up with the page until it is gone.
 */
export function blendSky(layer: HTMLElement, sky: HTMLElement): () => void {
  let previous = Number.NaN;
  const update = () => {
    const from = layer.getBoundingClientRect().top - sky.getBoundingClientRect().top;
    const start = Math.max(-BLEND, Math.round(from));
    if (start === previous) return;
    previous = start;
    sky.style.maskImage =
      start === -BLEND
        ? 'none'
        : `linear-gradient(to bottom, transparent ${start}px, black ${start + BLEND}px)`;
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  return () => {
    window.removeEventListener('scroll', update);
    window.removeEventListener('resize', update);
  };
}

/** Stretches the layer to the end of the ground, which lies outside the scene. */
export function reachGround(scene: HTMLElement, layer: HTMLElement, ground: HTMLElement) {
  const update = () => {
    const gap = ground.getBoundingClientRect().bottom - scene.getBoundingClientRect().bottom;
    layer.style.bottom = `${-Math.max(0, Math.floor(gap))}px`;
  };
  const resized = new ResizeObserver(update);
  resized.observe(scene);
  if (ground.parentElement) resized.observe(ground.parentElement);
  update();
  return () => resized.disconnect();
}
