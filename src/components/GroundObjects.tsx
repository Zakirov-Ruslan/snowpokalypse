import type { CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';

const GROUND_ITEMS = ['⛄', '🦌', '🎄', '⛄', '🎄'] as const;
const GROUND_LEFT = [8, 24, 78, 44, 62] as const;
const GROUND_SIZE = [92, 82, 124, 88, 112] as const;

export default function GroundObjects({ level }: { level: number }) {
  const count = Math.min(
    Math.max(level - CHAOS_THRESHOLDS.groundObjects + 1, 0),
    GROUND_ITEMS.length,
  );

  return (
    <div className="ground-objects" aria-hidden="true">
      {GROUND_ITEMS.slice(0, count).map((item, index) => (
        <span
          key={index}
          className="ground-object"
          style={
            {
              left: `${GROUND_LEFT[index]}%`,
              fontSize: `${GROUND_SIZE[index]}px`,
              '--ground-delay': `${index * 0.12}s`,
            } as CSSProperties
          }
        >
          {item}
        </span>
      ))}
    </div>
  );
}
