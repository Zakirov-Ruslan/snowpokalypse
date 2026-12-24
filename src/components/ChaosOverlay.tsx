import { useMemo, type CSSProperties } from 'react';
import { CHAOS_TEXT_COLORS, CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';
import EmojiStorm from './EmojiStorm';
import OrnamentRain from './OrnamentRain';

const CHAOS_WORDS = [
  'ХАОС',
  'СНЕГ',
  '🎄 С НОВЫМ ГОДОМ 🎄',
  'НЕ НАЖИМАТЬ',
  'ПОДАРКИ',
  'СЛОМАЕТСЯ СНЕГ',
  '🎅🎁🎄',
  '❄️❄️❄️',
  'HO-HO-HO',
  '🎉 ХАОС 🎉',
  'МАНДАРИНЫ',
  'ОЛИВЬЕ',
  '12 УДАРОВ',
  'СНЕГОПАД',
  '🎄🎁🎅⛄🦌',
  'ПРАЗДНИК',
] as const;

interface TextFragment {
  id: number;
  text: string;
  left: number;
  top: number;
  size: number;
  rotation: number;
  color: string;
  opacity: number;
  duration: number;
  delay: number;
  blur: number;
}

function createFragments(level: number): TextFragment[] {
  const density = window.innerWidth < 600 ? 0.68 : 1;
  const baseCount = level >= CHAOS_THRESHOLDS.overload ? 40 : 18;
  const count = Math.round(baseCount * density);
  const maxSize = level >= CHAOS_THRESHOLDS.overload ? 180 : 110;

  return Array.from({ length: count }, (_, id) => ({
    id,
    text: pickRandom(CHAOS_WORDS),
    left: randomBetween(-15, 92),
    top: randomBetween(-8, 94),
    size: randomBetween(26, maxSize),
    rotation: randomBetween(-42, 42),
    color: pickRandom(CHAOS_TEXT_COLORS),
    opacity: randomBetween(0.22, level >= CHAOS_THRESHOLDS.overload ? 0.78 : 0.52),
    duration: randomBetween(0.35, 1.5),
    delay: -randomBetween(0, 1.5),
    blur:
      level >= CHAOS_THRESHOLDS.overload && Math.random() < 0.3 ? randomBetween(0.3, 1.8) : 0,
  }));
}

export default function ChaosOverlay({ level }: { level: number }) {
  const fragments = useMemo(
    () => (level >= CHAOS_THRESHOLDS.textStorm ? createFragments(level) : []),
    [level],
  );

  return (
    <div
      className="chaos-overlay pointer-events-none absolute left-1/2 top-1/2 z-40 h-[112vh] w-[112vw] -translate-x-1/2 -translate-y-1/2 overflow-hidden"
      aria-hidden="true"
    >
      {level >= CHAOS_THRESHOLDS.colorWash && (
        <>
          <div className="chaos-colorwash" />
          <div className="chaos-colorwash chaos-colorwash--pulse" />
        </>
      )}

      {fragments.map((fragment) => (
        <span
          key={fragment.id}
          className="chaos-text-fragment"
          style={
            {
              left: `${fragment.left}%`,
              top: `${fragment.top}%`,
              fontSize: `${fragment.size}px`,
              color: fragment.color,
              '--frag-rot': `${fragment.rotation}deg`,
              '--frag-opacity': fragment.opacity,
              '--frag-duration': `${fragment.duration}s`,
              '--frag-delay': `${fragment.delay}s`,
              filter: `blur(${fragment.blur}px)`,
            } as CSSProperties
          }
        >
          {fragment.text}
        </span>
      ))}

      {level >= CHAOS_THRESHOLDS.ornamentRain && <OrnamentRain level={level} />}
      {level >= CHAOS_THRESHOLDS.emojiStorm && <EmojiStorm level={level} />}
    </div>
  );
}
