import { useMemo, type CSSProperties } from 'react';
import { CHAOS_ORNAMENT_COLORS, CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

const FALLING_EMOJIS = ['❄️', '🎁', '⭐', '🔔', '⛄', '🦌', '🍭', '🧦', '🎄', '🕯️'] as const;
const EDIBLE_EMOJIS = ['🍊', '🍬', '🍪', '🥂', '🍭', '🍫'] as const;

interface Ornament {
  id: number;
  left: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
  sway: number;
  spin: string;
  opacity: number;
  blur: number;
}

interface FallingEmoji {
  id: number;
  emoji: string;
  left: number;
  size: number;
  duration: number;
  delay: number;
  sway: number;
  spin: string;
  opacity: number;
  blur: number;
}

function createOrnaments(level: number): Ornament[] {
  const density = window.innerWidth < 600 ? 0.68 : 1;
  const baseCount = level >= CHAOS_THRESHOLDS.overload ? 46 : level >= CHAOS_THRESHOLDS.colorWash ? 30 : 20;
  const count = Math.round(baseCount * density);
  const maxSize = level >= CHAOS_THRESHOLDS.overload ? 96 : 70;

  return Array.from({ length: count }, (_, id) => {
    const duration = randomBetween(4.2, 9.5);

    return {
      id,
      left: randomBetween(-4, 100),
      size: randomBetween(24, maxSize),
      color: pickRandom(CHAOS_ORNAMENT_COLORS),
      duration,
      delay: -randomBetween(0, duration),
      sway: randomBetween(-120, 120),
      spin: `${Math.round(randomBetween(1, 3)) * 360 + randomBetween(0, 180)}deg`,
      opacity: randomBetween(0.75, 1),
      blur: level >= CHAOS_THRESHOLDS.overload && Math.random() < 0.22 ? randomBetween(0.4, 1.4) : 0,
    };
  });
}

function createFallingEmojis(level: number): FallingEmoji[] {
  const density = window.innerWidth < 600 ? 0.68 : 1;
  const baseCount = level >= CHAOS_THRESHOLDS.overload ? 32 : level >= CHAOS_THRESHOLDS.colorWash ? 20 : 14;
  const count = Math.round(baseCount * density);
  const maxSize = level >= CHAOS_THRESHOLDS.overload ? 145 : 96;

  return Array.from({ length: count }, (_, id) => {
    const duration = randomBetween(3.6, 8.4);

    return {
      id,
      emoji: pickRandom(FALLING_EMOJIS),
      left: randomBetween(-3, 100),
      size: randomBetween(34, maxSize),
      duration,
      delay: -randomBetween(0, duration),
      sway: randomBetween(-100, 100),
      spin: `${Math.round(randomBetween(-3, 3)) * 180}deg`,
      opacity: randomBetween(0.7, 1),
      blur: level >= CHAOS_THRESHOLDS.overload && Math.random() < 0.22 ? randomBetween(0.4, 1.4) : 0,
    };
  });
}

function createEdibleRain(level: number): FallingEmoji[] {
  const density = window.innerWidth < 600 ? 0.68 : 1;
  const baseCount = level >= CHAOS_THRESHOLDS.overload ? 22 : 12;
  const count = Math.round(baseCount * density);
  const maxSize = level >= CHAOS_THRESHOLDS.overload ? 118 : 78;

  return Array.from({ length: count }, (_, id) => {
    const duration = randomBetween(3.4, 8.2);

    return {
      id,
      emoji: pickRandom(EDIBLE_EMOJIS),
      left: randomBetween(-3, 100),
      size: randomBetween(26, maxSize),
      duration,
      delay: -randomBetween(0, duration),
      sway: randomBetween(-90, 90),
      spin: `${Math.round(randomBetween(-4, 4)) * 180}deg`,
      opacity: randomBetween(0.7, 1),
      blur: level >= CHAOS_THRESHOLDS.overload && Math.random() < 0.2 ? randomBetween(0.4, 1.2) : 0,
    };
  });
}

export default function OrnamentRain({ level }: { level: number }) {
  const ornaments = useMemo(() => createOrnaments(level), [level]);
  const fallingEmojis = useMemo(() => createFallingEmojis(level), [level]);
  const edibleItems = useMemo(
    () => (level >= CHAOS_THRESHOLDS.edibleRain ? createEdibleRain(level) : []),
    [level],
  );

  return (
    <div className="pointer-events-none absolute inset-0">
      {ornaments.map((ornament) => (
        <span
          key={`ornament-${ornament.id}`}
          className="ornament"
          style={
            {
              left: `${ornament.left}%`,
              width: `${ornament.size}px`,
              height: `${ornament.size}px`,
              '--ornament-color': ornament.color,
              '--ornament-duration': `${ornament.duration}s`,
              '--ornament-delay': `${ornament.delay}s`,
              '--ornament-sway': `${ornament.sway}px`,
              '--ornament-spin': ornament.spin,
              '--ornament-opacity': ornament.opacity,
              filter: `blur(${ornament.blur}px)`,
            } as CSSProperties
          }
        />
      ))}

      {fallingEmojis.map((item) => (
        <span
          key={`falling-${item.id}`}
          className="falling-emoji"
          style={
            {
              left: `${item.left}%`,
              fontSize: `${item.size}px`,
              '--fall-duration': `${item.duration}s`,
              '--fall-delay': `${item.delay}s`,
              '--fall-sway': `${item.sway}px`,
              '--fall-spin': item.spin,
              '--fall-opacity': item.opacity,
              filter: `blur(${item.blur}px) drop-shadow(0 0 10px rgba(255,255,255,0.35))`,
            } as CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}

      {edibleItems.map((item) => (
        <span
          key={`edible-${item.id}`}
          className="falling-emoji falling-emoji--edible"
          style={
            {
              left: `${item.left}%`,
              fontSize: `${item.size}px`,
              '--fall-duration': `${item.duration}s`,
              '--fall-delay': `${item.delay}s`,
              '--fall-sway': `${item.sway}px`,
              '--fall-spin': item.spin,
              '--fall-opacity': item.opacity,
              filter: `blur(${item.blur}px) drop-shadow(0 0 10px rgba(255,255,255,0.35))`,
            } as CSSProperties
          }
        >
          {item.emoji}
        </span>
      ))}
    </div>
  );
}
