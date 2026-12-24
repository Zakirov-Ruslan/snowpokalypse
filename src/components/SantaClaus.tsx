import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useAnimationFrame, useMotionValue } from 'framer-motion';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

const SANTA_SIZE = 80;
const TRAIL_EMOJIS = ['❄️', '❄', '❅'] as const;

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  drift: number;
}

export default function SantaClaus({ level }: { level: number }) {
  const x = useMotionValue(-SANTA_SIZE);
  const y = useMotionValue(window.innerHeight * 0.38);

  const timeRef = useRef(0);
  const levelRef = useRef(level);
  const nextTrailIdRef = useRef(0);
  const lastTrailAtRef = useRef(0);
  const trailTimersRef = useRef<number[]>([]);
  const [trail, setTrail] = useState<TrailParticle[]>([]);

  levelRef.current = level;

  useAnimationFrame((now, delta) => {
    timeRef.current += delta / 1000;

    const t = timeRef.current;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const travel = viewportWidth + SANTA_SIZE * 2;
    const speed = 78 + Math.min(levelRef.current, 10) * 4;
    const startOffset = viewportWidth * 0.22;
    const santaX = ((t * speed + startOffset) % travel) - SANTA_SIZE;
    const santaY =
      viewportHeight * 0.38 + Math.sin(t * 1.55) * Math.min(viewportHeight * 0.22, 190);

    x.set(santaX);
    y.set(santaY);

    if (
      levelRef.current >= CHAOS_THRESHOLDS.santaTrail &&
      now - lastTrailAtRef.current > 95
    ) {
      lastTrailAtRef.current = now;
      const id = nextTrailIdRef.current;
      nextTrailIdRef.current += 1;

      const particle: TrailParticle = {
        id,
        x: santaX + SANTA_SIZE / 2 + randomBetween(-14, 14),
        y: santaY + SANTA_SIZE / 2 + randomBetween(-14, 14),
        emoji: pickRandom(TRAIL_EMOJIS),
        drift: randomBetween(-20, 20),
      };

      setTrail((previous) => [...previous.slice(-24), particle]);

      const timer = window.setTimeout(() => {
        setTrail((previous) => previous.filter((item) => item.id !== id));
        trailTimersRef.current = trailTimersRef.current.filter((item) => item !== timer);
      }, 1400);
      trailTimersRef.current.push(timer);
    }
  });

  useEffect(
    () => () => {
      trailTimersRef.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {level >= CHAOS_THRESHOLDS.santaTrail &&
        trail.map((particle) => (
          <span
            key={particle.id}
            className="santa-trail absolute text-xl sm:text-2xl"
            style={
              {
                left: particle.x,
                top: particle.y,
                '--trail-drift': `${particle.drift}px`,
              } as CSSProperties
            }
          >
            {particle.emoji}
          </span>
        ))}

      <motion.div className="absolute left-0 top-0" style={{ x, y }}>
        <img
          src={`${import.meta.env.BASE_URL}santa.svg`}
          alt=""
          draggable={false}
          className="h-16 w-16 animate-santa-bob drop-shadow-[0_0_18px_rgba(255,255,255,0.35)] sm:h-20 sm:w-20"
        />
      </motion.div>
    </div>
  );
}
