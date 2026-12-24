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

export default function FrostEffect({ level }: { level: number }) {
  const flakes = useMemo(
    () => (level >= CHAOS_THRESHOLDS.giantFlakes ? createFlakes(level) : []),
    [level],
  );
  const spread = Math.max(36, 58 - (level - CHAOS_THRESHOLDS.frost) * 2);

  return (
    <>
      <div
        className="frost-vignette"
        aria-hidden="true"
        style={{ '--frost-spread': `${spread}%` } as CSSProperties}
      />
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
