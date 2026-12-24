import { useId, type CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';

const MIN_HEIGHT = 14;
const GROWTH_PER_LEVEL = 5;
const MAX_HEIGHT = 88;

const BACK_PATH =
  'M 0 140 L 0 92 C 60 70 130 66 200 84 C 270 60 360 58 440 80 C 520 56 610 60 690 82 C 770 58 860 54 950 78 C 1040 56 1130 62 1210 82 C 1290 64 1370 72 1440 90 L 1440 140 Z';

const FRONT_PATH =
  'M 0 140 L 0 106 C 70 88 150 84 230 100 C 320 80 420 78 510 98 C 600 78 700 80 790 100 C 880 80 980 76 1070 96 C 1160 78 1260 84 1340 100 C 1380 92 1410 96 1440 104 L 1440 140 Z';

const FRONT_CREST =
  'M 0 106 C 70 88 150 84 230 100 C 320 80 420 78 510 98 C 600 78 700 80 790 100 C 880 80 980 76 1070 96 C 1160 78 1260 84 1340 100 C 1380 92 1410 96 1440 104';

const SPARKLES = [
  { x: 140, y: 116, r: 2.6, delay: 0 },
  { x: 300, y: 106, r: 2, delay: 0.5 },
  { x: 460, y: 112, r: 2.8, delay: 1.1 },
  { x: 640, y: 104, r: 2.2, delay: 0.3 },
  { x: 810, y: 114, r: 2.6, delay: 0.9 },
  { x: 990, y: 106, r: 2, delay: 1.5 },
  { x: 1160, y: 112, r: 2.6, delay: 0.7 },
  { x: 1330, y: 110, r: 2.2, delay: 1.3 },
] as const;

export default function Snowdrift({ level }: { level: number }) {
  const uid = useId().replace(/:/g, '');
  const height = Math.min(
    MAX_HEIGHT,
    MIN_HEIGHT + (level - CHAOS_THRESHOLDS.snowdrift) * GROWTH_PER_LEVEL,
  );
  const backId = `snowdrift-back-${uid}`;
  const frontId = `snowdrift-front-${uid}`;
  const shadowId = `snowdrift-shadow-${uid}`;

  return (
    <div
      className="snowdrift"
      aria-hidden="true"
      style={{ '--drift-height': `${height}px` } as CSSProperties}
    >
      <svg className="snowdrift__svg" viewBox="0 0 1440 140" preserveAspectRatio="none">
        <defs>
          <linearGradient id={backId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#dff0fc" />
            <stop offset="0.55" stopColor="#b9d9ef" />
            <stop offset="1" stopColor="#8fb9d7" />
          </linearGradient>
          <linearGradient id={frontId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#f1faff" />
            <stop offset="0.85" stopColor="#d4ebf9" />
            <stop offset="1" stopColor="#b6d6ec" />
          </linearGradient>
          <filter id={shadowId} x="-2%" y="-60%" width="104%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <path d={BACK_PATH} fill={`url(#${backId})`} />
        <path
          d={FRONT_PATH}
          fill="rgba(15, 40, 70, 0.32)"
          filter={`url(#${shadowId})`}
          transform="translate(0 -7)"
        />
        <path d={FRONT_PATH} fill={`url(#${frontId})`} />
        <path
          d={FRONT_CREST}
          fill="none"
          stroke="rgba(255, 255, 255, 0.9)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {SPARKLES.map((sparkle, index) => (
          <circle
            key={index}
            className="snowdrift__sparkle"
            cx={sparkle.x}
            cy={sparkle.y}
            r={sparkle.r}
            fill="#ffffff"
            style={{ '--sparkle-delay': `${sparkle.delay}s` } as CSSProperties}
          />
        ))}
      </svg>
    </div>
  );
}
