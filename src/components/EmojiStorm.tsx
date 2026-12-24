import { useMemo, type CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

const STORM_EMOJIS = [
  '🎅',
  '🎄',
  '🎁',
  '⛄',
  '🦌',
  '🔔',
  '⭐',
  '🍪',
  '🕯️',
  '🧦',
  '❄️',
  '🍭',
  '🥂',
  '🎉',
  '🪅',
  '🎊',
  '🥳',
  '🌟',
] as const;

interface StormEmoji {
  id: number;
  emoji: string;
  left: number;
  top: number;
  size: number;
  rotation: number;
  duration: number;
  delay: number;
  dx: number;
  dy: number;
  scale: number;
  spinDuration: number;
  opacity: number;
  blur: number;
  hue: number;
}

function getBaseCount(level: number): number {
  if (level >= CHAOS_THRESHOLDS.overload) return 74;
  if (level >= CHAOS_THRESHOLDS.colorWash) return 48;
  if (level >= CHAOS_THRESHOLDS.ornamentRain) return 32;
  return 20;
}

function createStorm(level: number): StormEmoji[] {
  const density = window.innerWidth < 600 ? 0.68 : 1;
  const count = Math.round(getBaseCount(level) * density);
  const bigChance = level >= CHAOS_THRESHOLDS.overload ? 0.22 : 0.09;

  return Array.from({ length: count }, (_, id) => {
    const big = Math.random() < bigChance;

    return {
      id,
      emoji: pickRandom(STORM_EMOJIS),
      left: randomBetween(-6, 102),
      top: randomBetween(-6, 102),
      size: big ? randomBetween(84, 150) : randomBetween(24, 82),
      rotation: randomBetween(-180, 180),
      duration: randomBetween(2.4, 7.2),
      delay: -randomBetween(0, 7.2),
      dx: randomBetween(-80, 80),
      dy: randomBetween(-55, 55),
      scale: randomBetween(0.85, 1.25),
      spinDuration: randomBetween(2.5, 9),
      opacity: randomBetween(0.65, 1),
      blur:
        level >= CHAOS_THRESHOLDS.overload && Math.random() < 0.3
          ? randomBetween(0.4, 1.6)
          : 0,
      hue: randomBetween(-35, 35),
    };
  });
}

export default function EmojiStorm({ level }: { level: number }) {
  const items = useMemo(() => createStorm(level), [level]);

  return (
    <div className="pointer-events-none absolute inset-0">
      {items.map((item) => (
        <span
          key={item.id}
          className="emoji-storm-item"
          style={
            {
              left: `${item.left}%`,
              top: `${item.top}%`,
              fontSize: `${item.size}px`,
              '--emoji-rot': `${item.rotation}deg`,
              '--emoji-duration': `${item.duration}s`,
              '--emoji-delay': `${item.delay}s`,
              '--emoji-dx': `${item.dx}px`,
              '--emoji-dy': `${item.dy}px`,
              '--emoji-scale': item.scale,
              '--emoji-opacity': item.opacity,
              filter: `blur(${item.blur}px) hue-rotate(${item.hue}deg) drop-shadow(0 0 10px rgba(255,255,255,0.28))`,
            } as CSSProperties
          }
        >
          <span
            className="emoji-spin"
            style={{ '--emoji-spin-duration': `${item.spinDuration}s` } as CSSProperties}
          >
            {item.emoji}
          </span>
        </span>
      ))}
    </div>
  );
}
