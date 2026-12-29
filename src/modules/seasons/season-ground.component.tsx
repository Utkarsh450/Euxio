/**
 * The ground at the end of the page. What falls reaches down to it and settles there.
 * The element around it needs `position: relative`. It stays empty on pages without `SeasonFall`.
 */
export function SeasonGround() {
  return (
    <canvas
      data-season-ground
      aria-hidden
      width={0}
      height={0}
      className="pointer-events-none absolute bottom-0 left-0 h-18 w-[calc(100%+3px)] [image-rendering:pixelated]"
    />
  );
}
