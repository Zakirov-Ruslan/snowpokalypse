import type { CSSProperties } from 'react';
import { CHAOS_THRESHOLDS, GARLAND_COLORS } from '../data/chaosConfig';

const BULBS = Array.from({ length: 28 }, (_, index) => ({
  color: GARLAND_COLORS[index % GARLAND_COLORS.length],
  duration: 0.75 + ((index * 37) % 10) * 0.11,
  delay: ((index * 53) % 10) * 0.09,
}));

const SIDE_BULBS = Array.from({ length: 16 }, (_, index) => ({
  color: GARLAND_COLORS[(index + 2) % GARLAND_COLORS.length],
  duration: 0.7 + ((index * 41) % 10) * 0.12,
  delay: ((index * 29) % 10) * 0.1,
}));

const TINSEL_STRANDS = [
  { left: 8, length: 96 },
  { left: 22, length: 62 },
  { left: 37, length: 118 },
  { left: 54, length: 74 },
  { left: 69, length: 104 },
  { left: 86, length: 82 },
] as const;

interface GarlandRowProps {
  position: 'top' | 'bottom';
}

function GarlandRow({ position }: GarlandRowProps) {
  return (
    <div
      className={`pointer-events-none fixed inset-x-0 z-40 flex items-start justify-around px-1 ${
        position === 'top' ? 'top-0' : 'bottom-0 rotate-180'
      }`}
      aria-hidden="true"
    >
      {BULBS.map((bulb, index) => (
        <div key={index} className="flex flex-col items-center">
          <span className="h-2.5 w-px bg-amber-900/80" />
          <span
            className="garland-bulb block h-2.5 w-2.5 rounded-full sm:h-3.5 sm:w-3.5"
            style={
              {
                backgroundColor: bulb.color,
                '--bulb-color': bulb.color,
                '--bulb-duration': `${bulb.duration}s`,
                '--bulb-delay': `${bulb.delay}s`,
              } as CSSProperties
            }
          />
        </div>
      ))}
    </div>
  );
}

function SideGarland({ side }: { side: 'left' | 'right' }) {
  return (
    <div
      className={`pointer-events-none fixed inset-y-0 z-40 flex flex-col justify-around py-1 ${
        side === 'left' ? 'left-0 items-start' : 'right-0 items-end'
      }`}
      aria-hidden="true"
    >
      {SIDE_BULBS.map((bulb, index) => (
        <div key={index} className="flex items-center">
          {side === 'left' ? (
            <>
              <span
                className="garland-bulb block h-2.5 w-2.5 rounded-full sm:h-3.5 sm:w-3.5"
                style={
                  {
                    backgroundColor: bulb.color,
                    '--bulb-color': bulb.color,
                    '--bulb-duration': `${bulb.duration}s`,
                    '--bulb-delay': `${bulb.delay}s`,
                  } as CSSProperties
                }
              />
              <span className="h-px w-2.5 bg-amber-900/80" />
            </>
          ) : (
            <>
              <span className="h-px w-2.5 bg-amber-900/80" />
              <span
                className="garland-bulb block h-2.5 w-2.5 rounded-full sm:h-3.5 sm:w-3.5"
                style={
                  {
                    backgroundColor: bulb.color,
                    '--bulb-color': bulb.color,
                    '--bulb-duration': `${bulb.duration}s`,
                    '--bulb-delay': `${bulb.delay}s`,
                  } as CSSProperties
                }
              />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function Tinsel() {
  return (
    <div className="pointer-events-none fixed inset-0 z-40" aria-hidden="true">
      {TINSEL_STRANDS.map((strand, index) => (
        <span
          key={index}
          className="tinsel-strand"
          style={
            {
              left: `${strand.left}%`,
              height: `${strand.length}px`,
              '--tinsel-delay': `${(index % 3) * 0.35}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export default function Garland({ level }: { level: number }) {
  return (
    <>
      <GarlandRow position="top" />
      <GarlandRow position="bottom" />
      {level >= CHAOS_THRESHOLDS.sideTinsel && (
        <>
          <SideGarland side="left" />
          <SideGarland side="right" />
          <Tinsel />
        </>
      )}
    </>
  );
}
