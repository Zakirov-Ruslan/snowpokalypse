import type { CSSProperties } from 'react';
import { GARLAND_COLORS } from '../data/chaosConfig';

const BULBS = Array.from({ length: 28 }, (_, index) => ({
  color: GARLAND_COLORS[index % GARLAND_COLORS.length],
  duration: 0.75 + ((index * 37) % 10) * 0.11,
  delay: ((index * 53) % 10) * 0.09,
}));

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

export default function Garland() {
  return (
    <>
      <GarlandRow position="top" />
      <GarlandRow position="bottom" />
    </>
  );
}
