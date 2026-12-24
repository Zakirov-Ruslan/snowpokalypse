import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CHAOS_THRESHOLDS, GARLAND_COLORS } from '../data/chaosConfig';

interface TrailPoint {
  id: number;
  x: number;
  y: number;
  side: number;
}

const MAX_POINTS = 26;
const FOOTPRINT_TTL_MS = 1500;
const GARLAND_TTL_MS = 950;
const EMIT_INTERVAL_MS = 55;

export default function CursorTrail({ level }: { level: number }) {
  const showFootprints = level >= CHAOS_THRESHOLDS.cursorFootprints;
  const showGarland = level >= CHAOS_THRESHOLDS.cursorGarland;
  const ttl = showGarland ? Math.max(FOOTPRINT_TTL_MS, GARLAND_TTL_MS) : FOOTPRINT_TTL_MS;

  const [points, setPoints] = useState<TrailPoint[]>([]);
  const pointsRef = useRef<TrailPoint[]>([]);
  const lastEmitRef = useRef(0);
  const nextIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;

      const now = performance.now();
      if (now - lastEmitRef.current < EMIT_INTERVAL_MS) return;
      lastEmitRef.current = now;

      const id = nextIdRef.current;
      nextIdRef.current += 1;

      const point: TrailPoint = {
        id,
        x: event.clientX,
        y: event.clientY,
        side: id % 2 === 0 ? 1 : -1,
      };

      pointsRef.current = [...pointsRef.current, point].slice(-MAX_POINTS);
      setPoints(pointsRef.current);

      const timer = window.setTimeout(() => {
        pointsRef.current = pointsRef.current.filter((item) => item.id !== id);
        setPoints(pointsRef.current);
        timersRef.current = timersRef.current.filter((item) => item !== timer);
      }, ttl);
      timersRef.current.push(timer);
    };

    window.addEventListener('pointermove', handleMove);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
      pointsRef.current = [];
      setPoints([]);
    };
  }, [ttl]);

  const polyline = points.map((point) => `${point.x},${point.y}`).join(' ');

  return (
    <>
      {showFootprints && (
        <div className="cursor-trail" aria-hidden="true">
          {points.map((point) => (
            <span
              key={point.id}
              className="cursor-footprint"
              style={
                {
                  left: point.x + point.side * 7,
                  top: point.y + point.side * 5,
                  '--foot-rot': `${point.side * 18}deg`,
                  '--foot-ttl': `${FOOTPRINT_TTL_MS}ms`,
                } as CSSProperties
              }
            >
              🐾
            </span>
          ))}
        </div>
      )}

      {showGarland && points.length > 1 && (
        <svg className="cursor-garland" aria-hidden="true">
          <polyline
            points={polyline}
            fill="none"
            stroke="rgba(244, 196, 48, 0.75)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {points.map((point, index) =>
            index % 2 === 0 ? (
              <circle
                key={point.id}
                cx={point.x}
                cy={point.y}
                r="4"
                fill={GARLAND_COLORS[index % GARLAND_COLORS.length]}
                className="cursor-garland__bulb"
              />
            ) : null,
          )}
        </svg>
      )}
    </>
  );
}
