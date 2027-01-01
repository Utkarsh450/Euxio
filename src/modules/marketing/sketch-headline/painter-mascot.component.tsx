import type { Ref } from 'react';
import { MascotFace } from './mascot-face.component';
import { sketchHeadlineStyles as styles } from './sketch-headline.styles';

const leg = (x: number, side: 1 | -1) => (
  <g style={{ rotate: `calc(var(--stride, 0) * ${side * 24}deg)`, transformOrigin: `${x}px 74px` }}>
    <path d={`M${x} 74v11`} stroke="#d9641f" strokeWidth="6" strokeLinecap="round" />
    <ellipse cx={x + 2} cy="87" rx="6.4" ry="3.8" fill="#8a3a14" />
  </g>
);

/** A small tangerine with a crayon. The tip of the crayon is the bottom left corner. */
export function PainterMascot({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} data-mascot="painter" className={styles.painter}>
      <svg viewBox="0 0 100 100">
        <defs>
          <radialGradient id="painter-body" cx="36%" cy="24%" r="86%">
            <stop offset="0" stopColor="#ffd98f" />
            <stop offset="0.45" stopColor="#ffa540" />
            <stop offset="1" stopColor="#ea6a1c" />
          </radialGradient>
          <linearGradient id="painter-leaf" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#2c9c4f" />
            <stop offset="1" stopColor="#7be08c" />
          </linearGradient>
          <linearGradient id="crayon-round" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
            <stop offset="0.45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {leg(56, 1)}
        {leg(72, -1)}
        {/* The far arm waves for balance */}
        <path
          d="M89 52q9-3 9-13"
          fill="none"
          stroke="#e8701f"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M64 17q0-6-3-9"
          fill="none"
          stroke="#7a4a22"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path d="M63 11C67 1 79-1 87 3 84 13 73 17 63 11Z" fill="url(#painter-leaf)" />
        <path d="M65 10.5q9-1 17-5" fill="none" stroke="#1f7a3c" strokeWidth="1" opacity="0.6" />
        <ellipse cx="64" cy="47" rx="29" ry="31" fill="url(#painter-body)" />
        <path
          d="M46 26q7-7 17-7"
          fill="none"
          stroke="#fff"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.6"
        />
        <circle cx="42" cy="33" r="2" fill="#fff" opacity="0.6" />
        <path
          d="M89 58c-4 12-14 19-25 19"
          fill="none"
          stroke="#ffd3a1"
          strokeWidth="1.6"
          strokeLinecap="round"
          opacity="0.5"
        />
        <MascotFace x={60} y={45} cheek="#ff5f57" />
        {/* The crayon: bare wax at the tip, a paper sleeve above it */}
        <g transform="rotate(42 0 100)">
          <path d="M-2.5 98.5Q0 101.5 2.5 98.5L7 84H-7Z" fill="var(--ink)" />
          <rect x="-8" y="79" width="16" height="6" rx="1.5" fill="var(--ink)" />
          <rect x="-9" y="42" width="18" height="38" rx="2" fill="var(--ink)" />
          <rect x="-9" y="42" width="18" height="38" rx="2" fill="#fff" opacity="0.28" />
          <path d="M-9 48H9M-9 74H9" stroke="#1d1d1f" strokeWidth="2" opacity="0.75" />
          <path
            d="M-9 54q4.5-3.5 9 0t9 0M-9 68q4.5 3.5 9 0t9 0"
            fill="none"
            stroke="#1d1d1f"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <rect x="-7.5" y="37" width="15" height="6" rx="2" fill="var(--ink)" />
          <path d="M-9 42h18v38l-2 4L2.5 98.5h-5L-7 84l-2-4Z" fill="url(#crayon-round)" />
        </g>
        {/* The hand closes around it */}
        <path
          d="M42 60q-3 5-8 6"
          fill="none"
          stroke="#f08a30"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <circle cx="32" cy="65" r="6.5" fill="#ffae52" />
        <path
          d="M27.5 62.5q4-2 8 0M27 66q4-2 8 0"
          fill="none"
          stroke="#d9641f"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
