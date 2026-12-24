import { useMemo, type CSSProperties } from 'react';
import { CHAOS_TEXT_COLORS, CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

interface GlitchBlock {
  id: number;
  left: number;
  top: number;
  width: number;
  height: number;
  color: string;
  duration: number;
  delay: number;
  opacity: number;
}

function createBlocks(level: number): GlitchBlock[] {
  const count = level >= CHAOS_THRESHOLDS.overload ? 22 : 12;

  return Array.from({ length: count }, (_, id) => ({
    id,
    left: randomBetween(-4, 96),
    top: randomBetween(-4, 96),
    width: randomBetween(18, 120),
    height: randomBetween(10, 56),
    color: pickRandom(CHAOS_TEXT_COLORS),
    duration: randomBetween(0.18, 0.9),
    delay: -randomBetween(0, 4),
    opacity: randomBetween(0.35, 0.8),
  }));
}

export default function ScreenNoise({ level }: { level: number }) {
  const blocks = useMemo(
    () => (level >= CHAOS_THRESHOLDS.glitchBlocks ? createBlocks(level) : []),
    [level],
  );
  const intense = level >= CHAOS_THRESHOLDS.overload;

  return (
    <div
      className={`screen-noise ${intense ? 'screen-noise--intense' : ''}`}
      aria-hidden="true"
    >
      <div className="crt-scanlines" />
      <div className="crt-grain" />
      <div className="crt-band" />
      {blocks.map((block) => (
        <span
          key={block.id}
          className="glitch-block"
          style={
            {
              left: `${block.left}%`,
              top: `${block.top}%`,
              width: `${block.width}px`,
              height: `${block.height}px`,
              backgroundColor: block.color,
              '--block-opacity': block.opacity,
              '--block-duration': `${block.duration}s`,
              '--block-delay': `${block.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
