import { useId } from 'react';
import { skyAt, sunHeight } from './sun-slider.sky';
import { sunSliderStyles as styles } from './sun-slider.styles';

const WIDE = 320;
const HORIZON = 150;
/** Always the same ones, so the static page and the browser draw the same sky. */
const stars = Array.from({ length: 34 }, (_, index) => ({
  x: (index * 97 + 23) % WIDE,
  y: (index * 53 + 11) % 118,
  size: 0.5 + ((index * 7) % 5) * 0.17,
}));

interface SceneProps {
  /** From 0 to 1, where the handle stands. */
  part: number;
  minutes: number;
  sunrise: number;
  sunset: number;
}

/** The land under the sky at one moment. The sun stands above the finger, as high as it is then. */
export function Scene({ part, minutes, sunrise, sunset }: SceneProps) {
  const id = useId();
  const height = sunHeight(minutes, sunrise, sunset);
  const sky = skyAt(height);
  // The moon and the sun stay whole at both ends.
  const x = 18 + part * (WIDE - 36);
  const y = HORIZON - height * 104;
  const moonY = HORIZON + height * 96;
  const sun = `color-mix(in oklab, #ff8a3c ${Math.round(sky.warm * 100)}%, #fff6d8)`;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDE} 220`}
      preserveAspectRatio="xMidYMid slice"
      className={styles.scene}
    >
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} />
          <stop offset="0.76" stopColor={sky.low} />
        </linearGradient>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor={sun} stopOpacity="0.75" />
          <stop offset="0.35" stopColor={sun} stopOpacity="0.24" />
          <stop offset="1" stopColor={sun} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-lamp`}>
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffcf7a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={WIDE} height="220" fill={`url(#${id}-sky)`} />
      <g fill="#fff" opacity={sky.dark}>
        {stars.map((star) => (
          <circle key={`${star.x}-${star.y}`} cx={star.x} cy={star.y} r={star.size} />
        ))}
      </g>
      {/* The other side of the sky: a moon that is up while the sun is down. */}
      <g opacity={sky.dark} transform={`translate(${x} ${moonY})`}>
        <circle r="11" fill="#eef1ff" />
        <circle cx="-3" cy="-3" r="2.3" fill="#cfd5ee" />
        <circle cx="4" cy="2" r="1.6" fill="#cfd5ee" />
        <circle cx="-1" cy="5" r="1.2" fill="#cfd5ee" />
      </g>
      <g transform={`translate(${x} ${y})`}>
        <circle r="74" fill={`url(#${id}-glow)`} />
        <circle r="13" fill={sun} />
      </g>
      <path
        d="M0 152 C30 128 56 124 84 142 C112 116 146 112 178 140 C208 122 244 118 270 138 C290 128 306 130 320 136 V220 H0Z"
        fill={sky.far}
      />
      <path
        d="M0 176 C44 148 88 150 132 168 C176 146 226 144 268 164 C290 158 306 158 320 162 V220 H0Z"
        fill={sky.middle}
      />
      <circle cx="233" cy="160" r="26" fill={`url(#${id}-lamp)`} opacity={sky.dark * 0.7} />
      <g fill={sky.front}>
        <path d="M222 154 L234 144 L246 154 V170 H222Z" />
        <path d="M240 145 h3.4 v6 h-3.4z" />
      </g>
      <path
        d="M230 157 h7 v7 h-7z"
        fill={`color-mix(in oklab, #ffd98a ${Math.round(sky.dark * 100)}%, ${sky.middle})`}
      />
      <path d="M0 198 C60 172 120 176 176 190 C226 174 280 172 320 184 V220 H0Z" fill={sky.front} />
    </svg>
  );
}
