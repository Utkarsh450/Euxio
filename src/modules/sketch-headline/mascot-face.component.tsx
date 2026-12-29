interface MascotFaceProps {
  x: number;
  y: number;
  cheek: string;
}

/** The same face for both mascots, so they look like a family. */
export function MascotFace({ x, y, cheek }: MascotFaceProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="-15.5" cy="6.5" rx="4.6" ry="2.9" fill={cheek} opacity="0.6" />
      <ellipse cx="15.5" cy="6.5" rx="4.6" ry="2.9" fill={cheek} opacity="0.6" />
      <g className="origin-center [transform-box:fill-box] motion-safe:animate-[blink_3.4s_linear_infinite]">
        <ellipse cx="-8" rx="3.7" ry="5" fill="#2b1a17" />
        <ellipse cx="8" rx="3.7" ry="5" fill="#2b1a17" />
        <circle cx="-9" cy="-2" r="1.5" fill="#fff" />
        <circle cx="7" cy="-2" r="1.5" fill="#fff" />
        <circle cx="-6.8" cy="2" r="0.8" fill="#fff" opacity="0.7" />
        <circle cx="9.2" cy="2" r="0.8" fill="#fff" opacity="0.7" />
      </g>
      <path d="M-4 6.6c0 6.6 8 6.6 8 0Z" fill="#7c2a2a" />
      <path d="M-2.4 10.2c1.4-1.5 3.4-1.5 4.8 0-1.4 1.6-3.4 1.6-4.8 0Z" fill="#ff8f8f" />
    </g>
  );
}
