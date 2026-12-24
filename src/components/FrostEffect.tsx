import { useMemo, type CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { randomBetween } from '../utils/random';

interface GiantFlake {
  id: number;
  left: number;
  size: number;
  blur: number;
  opacity: number;
  duration: number;
  delay: number;
  drift: number;
}

function createFlakes(level: number): GiantFlake[] {
  const count =
    level >= CHAOS_THRESHOLDS.overload ? 7 : level >= CHAOS_THRESHOLDS.colorWash ? 6 : 4;
  const maxSize = level >= CHAOS_THRESHOLDS.overload ? 300 : 220;

  return Array.from({ length: count }, (_, id) => ({
    id,
    left: randomBetween(-8, 98),
    size: randomBetween(110, maxSize),
    blur: randomBetween(6, 14),
    opacity: randomBetween(0.3, 0.6),
    duration: randomBetween(16, 28),
    delay: -randomBetween(0, 28),
    drift: randomBetween(-12, 12),
  }));
}

function FrostCrystal({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <svg
      className={`frost-crystal ${mirrored ? 'frost-crystal--right' : 'frost-crystal--left'}`}
      viewBox="0 0 170 170"
      aria-hidden="true"
      style={{ '--crystal-scale-x': mirrored ? -1 : 1 } as CSSProperties}
    >
      <g fill="none" stroke="rgba(214, 240, 255, 0.8)" strokeWidth="3" strokeLinecap="round">
        <path d="M4 166 L132 38" />
        <path d="M40 130 L30 92" />
        <path d="M40 130 L80 138" />
        <path d="M68 102 L58 64" />
        <path d="M68 102 L108 110" />
        <path d="M96 74 L86 38" />
        <path d="M96 74 L136 82" />
        <path d="M132 38 L124 10" />
        <path d="M132 38 L162 46" />
      </g>
      <g fill="rgba(232, 247, 255, 0.75)">
        <circle cx="30" cy="92" r="2.4" />
        <circle cx="80" cy="138" r="2.4" />
        <circle cx="58" cy="64" r="2.4" />
        <circle cx="108" cy="110" r="2.4" />
        <circle cx="86" cy="38" r="2.4" />
        <circle cx="136" cy="82" r="2.4" />
        <circle cx="124" cy="10" r="2.4" />
        <circle cx="162" cy="46" r="2.4" />
      </g>
    </svg>
  );
}

export default function FrostEffect({ level }: { level: number }) {
  const flakes = useMemo(
    () => (level >= CHAOS_THRESHOLDS.giantFlakes ? createFlakes(level) : []),
    [level],
  );
  const spread = Math.max(36, 58 - (level - CHAOS_THRESHOLDS.frost) * 2);
  const topFrostHeight = Math.min(52, 18 + (level - CHAOS_THRESHOLDS.topFrost) * 2.5);

  return (
    <>
      {level >= CHAOS_THRESHOLDS.topFrost && (
        <div
          className="top-frost"
          aria-hidden="true"
          style={{ '--top-frost-height': `${topFrostHeight}px` } as CSSProperties}
        />
      )}
      {level >= CHAOS_THRESHOLDS.frost && (
        <div
          className="frost-vignette"
          aria-hidden="true"
          style={{ '--frost-spread': `${spread}%` } as CSSProperties}
        />
      )}
      {level >= CHAOS_THRESHOLDS.frostCrystal && (
        <>
          <FrostCrystal />
          <FrostCrystal mirrored />
        </>
      )}
      {level >= CHAOS_THRESHOLDS.frostCrust && <div className="ice-crust" aria-hidden="true" />}
      {flakes.length > 0 && (
        <div className="giant-flakes" aria-hidden="true">
          {flakes.map((flake) => (
            <span
              key={flake.id}
              className="giant-flake"
              style={
                {
                  left: `${flake.left}%`,
                  fontSize: `${flake.size}px`,
                  '--giant-blur': `${flake.blur}px`,
                  '--giant-opacity': flake.opacity,
                  '--giant-duration': `${flake.duration}s`,
                  '--giant-delay': `${flake.delay}s`,
                  '--giant-drift': `${flake.drift}vw`,
                } as CSSProperties
              }
            >
              ❄️
            </span>
          ))}
        </div>
      )}
    </>
  );
}
