import { useId } from 'react';

interface SnowCapProps {
  height: number;
}

const BODY_PATH =
  'M 6 26 C 12 12 32 8 48 14 C 60 3 92 1 108 12 C 122 1 152 0 170 10 C 188 1 218 4 232 14 C 250 7 282 12 294 26 C 298 32 288 36 276 36 C 262 38 248 34 234 35 C 216 39 196 37 180 35 C 164 38 146 38 130 35 C 112 37 94 37 78 35 C 62 38 44 37 30 35 C 14 34 2 32 6 26 Z M 54 33 C 56 40 63 40 65 34 Z M 140 34 C 142 41 150 41 151 35 Z M 236 33 C 238 40 245 40 247 34 Z';

export default function SnowCap({ height }: SnowCapProps) {
  const uid = useId().replace(/:/g, '');
  const bodyId = `snowcap-body-${uid}`;
  const shadowId = `snowcap-shadow-${uid}`;

  return (
    <svg
      className="button-snowcap"
      viewBox="0 0 300 42"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{ top: `${-height * 0.6}px`, height: `${height}px` }}
    >
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#f1faff" />
          <stop offset="0.82" stopColor="#d2e9f8" />
          <stop offset="1" stopColor="#b4d4ea" />
        </linearGradient>
        <filter id={shadowId} x="-8%" y="-40%" width="116%" height="200%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
      </defs>
      <path
        d={BODY_PATH}
        fill="rgba(12, 32, 60, 0.4)"
        filter={`url(#${shadowId})`}
        transform="translate(0 2.5)"
      />
      <path d={BODY_PATH} fill={`url(#${bodyId})`} />
      <ellipse cx="96" cy="9" rx="30" ry="3.2" fill="#ffffff" opacity="0.9" />
      <ellipse cx="176" cy="7" rx="26" ry="2.8" fill="#ffffff" opacity="0.85" />
      <ellipse cx="240" cy="13" rx="20" ry="2.4" fill="#ffffff" opacity="0.8" />
      <ellipse cx="40" cy="17" rx="16" ry="2.2" fill="#ffffff" opacity="0.75" />
    </svg>
  );
}
