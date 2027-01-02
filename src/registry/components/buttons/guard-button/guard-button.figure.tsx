import { useId } from 'react';

/** The guard, drawn around his own middle. The engine moves his parts by their names. */
export function GuardFigure() {
  const skin = useId();
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 z-1 size-full overflow-visible"
    >
      <g data-part="guard" visibility="hidden">
        <ellipse cy="21" rx="14" ry="2.6" fill="#000" opacity="0.12" />
        <g fill="#1d1d20">
          <rect data-part="foot-a" x="-10" y="16.5" width="9" height="5" rx="2.5" />
          <rect data-part="foot-b" x="1" y="16.5" width="9" height="5" rx="2.5" />
        </g>
        <g data-part="body">
          <circle r="18.5" fill={`url(#${skin})`} stroke="#000" strokeOpacity="0.08" />
          <g data-part="arms" opacity="0" fill="#fff" stroke="#000" strokeOpacity="0.14">
            <rect x="-22.5" y="-7" width="12" height="6.4" rx="3.2" />
            <rect x="-23.5" y="3" width="12" height="6.4" rx="3.2" />
          </g>
          <g
            data-part="eyes"
            stroke="#1d1d20"
            strokeWidth="2.3"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          >
            <g data-part="open" fill="#1d1d20" stroke="none">
              <ellipse cx="-4.6" cy="-2" rx="2.3" ry="3.9" />
              <ellipse cx="4.6" cy="-2" rx="2.3" ry="3.9" />
            </g>
            <path
              data-part="hard"
              visibility="hidden"
              d="M-7.6-4.6l4.2 2.6-4.2 2.6M7.6-4.6L3.4-2l4.2 2.6"
            />
            <path
              data-part="glad"
              visibility="hidden"
              d="M-7.4-.8q2.6-3.8 5.2 0M2.2-.8q2.6-3.8 5.2 0"
            />
            <path data-part="brows" visibility="hidden" d="M-8-9.4l5.4 2M8-9.4l-5.4 2" />
            <path data-part="mouth" d="M-2.4 6.6q2.4 1.8 4.8 0" strokeWidth="1.9" />
            <g fill="#ff9d9d" stroke="none" opacity="0.6">
              <ellipse cx="-10" cy="4.4" rx="2.6" ry="1.7" />
              <ellipse cx="10" cy="4.4" rx="2.6" ry="1.7" />
            </g>
          </g>
        </g>
      </g>
      {Array.from({ length: 12 }, (_, i) => (
        <path
          key={i}
          data-drop
          opacity="0"
          d="M0-5.4C2.4-1.9 3.4-.3 3.4 1.5a3.4 3.4 0 0 1-6.8 0C-3.4-.3-2.4-1.9 0-5.4z"
        />
      ))}
      <defs>
        <radialGradient id={skin} cx="0.36" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.65" stopColor="#f4f2ee" />
          <stop offset="1" stopColor="#d6d3cd" />
        </radialGradient>
      </defs>
    </svg>
  );
}
