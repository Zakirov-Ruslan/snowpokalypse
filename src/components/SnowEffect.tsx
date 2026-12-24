import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import confetti from 'canvas-confetti';
import { CHAOS_THRESHOLDS, HOLIDAY_COLORS, type ChaosPhase } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

const CORNER_CRACKERS = [
  { origin: { x: 0, y: 0 }, angle: -45 },
  { origin: { x: 1, y: 0 }, angle: 135 },
  { origin: { x: 0, y: 1 }, angle: 45 },
  { origin: { x: 1, y: 1 }, angle: -135 },
] as const;

interface Snowflake {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  blur: number;
}

function createSnowflakes(count: number): Snowflake[] {
  return Array.from({ length: count }, (_, id) => {
    const size = randomBetween(3, 11);
    return {
      id,
      left: randomBetween(0, 100),
      size,
      duration: randomBetween(5.5, 13),
      delay: -randomBetween(0, 13),
      drift: randomBetween(-8, 8),
      opacity: randomBetween(0.45, 0.95),
      blur: size < 5 ? randomBetween(0, 0.9) : 0,
    };
  });
}

interface SnowEffectProps {
  level: number;
  clickCount: number;
  phase: ChaosPhase;
}

export default function SnowEffect({ level, clickCount, phase }: SnowEffectProps) {
  const heavySnow = level >= CHAOS_THRESHOLDS.heavySnow;
  const isConfetti = level >= CHAOS_THRESHOLDS.confetti;
  const snowUp = level >= CHAOS_THRESHOLDS.snowUp;
  const snowflakes = useMemo(() => createSnowflakes(heavySnow ? 95 : 55), [heavySnow]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const confettiApiRef = useRef<confetti.CreateTypes | null>(null);

  useEffect(() => {
    if (!isConfetti) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const api = confetti.create(canvas, { resize: true, useWorker: false });
    confettiApiRef.current = api;

    return () => {
      api.reset();
      confettiApiRef.current = null;
    };
  }, [isConfetti]);

  useEffect(() => {
    const api = confettiApiRef.current;
    if (!isConfetti || !api || clickCount === 0) return;

    const extra = Math.max(0, level - CHAOS_THRESHOLDS.confetti);

    api({
      particleCount: 90 + extra * 9,
      spread: 80,
      startVelocity: 46,
      origin: { x: 0.5, y: 0.62 },
      colors: HOLIDAY_COLORS,
      scalar: 1.05,
      ticks: 210 + extra * 8,
    });
    api({
      particleCount: 35 + extra * 5,
      angle: 60,
      spread: 60,
      origin: { x: 0, y: 0.75 },
      colors: HOLIDAY_COLORS,
      scalar: 0.9,
    });
    api({
      particleCount: 35 + extra * 5,
      angle: 120,
      spread: 60,
      origin: { x: 1, y: 0.75 },
      colors: HOLIDAY_COLORS,
      scalar: 0.9,
    });

    if (level >= CHAOS_THRESHOLDS.cornerCrackers) {
      CORNER_CRACKERS.forEach((corner) => {
        api({
          particleCount: 32 + extra * 4,
          spread: 55,
          startVelocity: 58,
          angle: corner.angle,
          origin: corner.origin,
          colors: HOLIDAY_COLORS,
          scalar: 1,
        });
      });
    } else if (level >= CHAOS_THRESHOLDS.cornerCracker) {
      const corner = pickRandom(CORNER_CRACKERS);
      api({
        particleCount: 28 + extra * 4,
        spread: 55,
        startVelocity: 54,
        angle: corner.angle,
        origin: corner.origin,
        colors: HOLIDAY_COLORS,
        scalar: 1,
      });
    }
  }, [clickCount, isConfetti, level]);

  useEffect(() => {
    if (!isConfetti) return undefined;

    const intervalMs = Math.max(70, 235 - Math.max(0, level - 4) * 14);
    const rainCount =
      level >= CHAOS_THRESHOLDS.overload
        ? 20
        : level >= CHAOS_THRESHOLDS.colorWash
          ? 16
          : level >= CHAOS_THRESHOLDS.garlands
            ? 8
            : 5;

    const timer = window.setInterval(() => {
      const api = confettiApiRef.current;
      if (!api) return;

      api({
        particleCount: rainCount,
        startVelocity: 0,
        gravity: snowUp ? -0.55 : 0.55,
        ticks: 260,
        spread: 100,
        origin: { x: Math.random(), y: snowUp ? 1.05 : -0.05 },
        colors: HOLIDAY_COLORS,
        scalar: 0.9,
        shapes: ['square', 'circle'],
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [isConfetti, level, snowUp]);

  useEffect(() => {
    if (phase !== 'victory') return undefined;

    const timers = [0, 350, 700].map((delay, index) =>
      window.setTimeout(() => {
        const api = confettiApiRef.current;
        if (!api) return;

        api({
          particleCount: 140,
          spread: 100 + index * 20,
          startVelocity: 55,
          origin: { x: index % 2 === 0 ? 0.25 : 0.75, y: 0.65 },
          colors: HOLIDAY_COLORS,
          scalar: 1.15,
        });
      }, delay),
    );

    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [phase]);

  return (
    <>
      {level >= CHAOS_THRESHOLDS.snow && !isConfetti && (
        <div className="snow-layer" aria-hidden="true">
          {snowflakes.map((flake) => (
            <span
              key={flake.id}
              className="snowflake"
              style={
                {
                  '--snow-left': `${flake.left}%`,
                  '--snow-size': `${flake.size}px`,
                  '--snow-duration': `${flake.duration}s`,
                  '--snow-delay': `${flake.delay}s`,
                  '--snow-drift': `${flake.drift}vw`,
                  '--snow-opacity': flake.opacity,
                  '--snow-blur': `${flake.blur}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}

      {isConfetti && <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />}
    </>
  );
}
