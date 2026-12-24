import type { CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';

const FRAGMENTS = [
  { left: 4, top: 10, rotation: -6, scale: 1 },
  { left: 36, top: 62, rotation: 7, scale: 0.86 },
  { left: 12, top: 80, rotation: 2, scale: 0.7 },
] as const;

export default function MirrorFragment({ level }: { level: number }) {
  const count = level >= CHAOS_THRESHOLDS.overload ? 3 : 2;

  return (
    <div className="mirror-fragment-layer" aria-hidden="true">
      {FRAGMENTS.slice(0, count).map((fragment, index) => (
        <span
          key={index}
          className="mirror-fragment"
          style={
            {
              left: `${fragment.left}%`,
              top: `${fragment.top}%`,
              '--mf-rot': `${fragment.rotation}deg`,
              '--mf-scale': fragment.scale,
            } as CSSProperties
          }
        >
          🎄 Кнопка «Не нажимать»
        </span>
      ))}
    </div>
  );
}
