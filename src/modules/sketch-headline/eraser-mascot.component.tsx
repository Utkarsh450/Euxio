import type { Ref } from 'react';
import { MascotFace } from './mascot-face.component';
import { sketchHeadlineStyles as styles } from './sketch-headline.styles';

/** An eraser in a paper sleeve. It rubs with its bottom edge, in the middle. */
export function EraserMascot({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} data-mascot="eraser" className={styles.eraser}>
      <svg viewBox="0 0 100 100">
        <defs>
          <linearGradient id="eraser-body" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#ffd3e0" />
            <stop offset="0.5" stopColor="#ff9dbb" />
            <stop offset="1" stopColor="#ea6590" />
          </linearGradient>
          <linearGradient id="eraser-sleeve" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#9cc4ff" />
            <stop offset="0.5" stopColor="#4d7cdc" />
            <stop offset="1" stopColor="#3a62b8" />
          </linearGradient>
        </defs>
        <g transform="rotate(-9 50 98)">
          <path
            d="M23 62q-11 2-13 12M77 62q12-2 14-13"
            fill="none"
            stroke="#f07ba2"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path
            d="M21 34a14 14 0 0 1 14-14h30a14 14 0 0 1 14 14v46q0 18-16 18H37q-16 0-16-18Z"
            fill="url(#eraser-body)"
          />
          <path
            d="M19 32a14 14 0 0 1 14-14h34a14 14 0 0 1 14 14v18H19Z"
            fill="url(#eraser-sleeve)"
          />
          <path d="M19 40h62v5H19Z" fill="#fff" opacity="0.9" />
          <path
            d="M28 27q3-4 9-4h10"
            fill="none"
            stroke="#fff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Worn down on one side */}
          <path
            d="M30 96q20 5 40-2"
            fill="none"
            stroke="#c94a78"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.4"
          />
          <MascotFace x={50} y={66} cheek="#ff4f7e" />
        </g>
        <circle cx="18" cy="96" r="2" fill="#ff9dbb" />
        <circle cx="84" cy="97" r="1.6" fill="#ff9dbb" />
        <circle cx="10" cy="98" r="1.2" fill="#ea6590" />
      </svg>
    </div>
  );
}
