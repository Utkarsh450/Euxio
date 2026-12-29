/**
 * Lets snow, leaves or petals settle on the element around it, which needs `position: relative`.
 * It stays empty in summer, and must not be clipped by that element.
 */
export function SeasonCap({ hidden = false }: { hidden?: boolean }) {
  return (
    <canvas
      data-season-cap
      aria-hidden
      hidden={hidden}
      width={0}
      height={0}
      className="pointer-events-none absolute top-0 left-0 z-10"
    />
  );
}
