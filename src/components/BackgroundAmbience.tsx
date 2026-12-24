import { useMemo, type CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { randomBetween } from '../utils/random';

interface Star {
  id: number;
  left: number;
  top: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

const STAR_TIERS = [12, 18, 26, 36] as const;

function getStarTier(level: number): number {
  if (level >= CHAOS_THRESHOLDS.overload) return 3;
  if (level >= CHAOS_THRESHOLDS.garlands) return 2;
  if (level >= CHAOS_THRESHOLDS.tilt) return 1;
  return 0;
}

function createStars(tier: number): Star[] {
  return Array.from({ length: STAR_TIERS[tier] }, (_, id) => ({
    id,
    left: randomBetween(2, 98),
    top: randomBetween(2, 92),
    size: randomBetween(1.5, 3.5),
    duration: randomBetween(1.6, 4.2),
    delay: -randomBetween(0, 4),
    opacity: randomBetween(0.45, 0.95),
  }));
}

export default function BackgroundAmbience({ level }: { level: number }) {
  const tier = getStarTier(level);
  const stars = useMemo(() => createStars(tier), [tier]);
  const glowStrength =
    level >= CHAOS_THRESHOLDS.overload ? 0.75 : level >= CHAOS_THRESHOLDS.garlands ? 0.55 : 0.38;

  return (
    <>
      <div className="twinkling-stars" aria-hidden="true">
        {stars.map((star) => (
          <span
            key={star.id}
            className="twinkle-star"
            style={
              {
                left: `${star.left}%`,
                top: `${star.top}%`,
                width: `${star.size}px`,
                height: `${star.size}px`,
                '--star-duration': `${star.duration}s`,
                '--star-delay': `${star.delay}s`,
                '--star-opacity': star.opacity,
              } as CSSProperties
            }
          />
        ))}
      </div>

      {level >= CHAOS_THRESHOLDS.bgGlow && (
        <div
          className="color-glow"
          aria-hidden="true"
          style={{ '--glow-strength': glowStrength } as CSSProperties}
        />
      )}
    </>
  );
}
