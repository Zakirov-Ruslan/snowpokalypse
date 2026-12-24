import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { motion, useAnimationFrame, useMotionValue } from 'framer-motion';
import { CHAOS_THRESHOLDS, MAX_CHAOS_LEVEL } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

const BASE_SANTA_SIZE = 80;
const TRAIL_EMOJIS = ['❄️', '❄', '❅'] as const;
const SANTA_COUNTS = [2, 3, 4, 5, 7];

interface TrailParticle {
  id: number;
  x: number;
  y: number;
  emoji: string;
  drift: number;
}

interface SantaConfig {
  speed: number;
  lane: number;
  amplitude: number;
  phase: number;
  sizeFactor: number;
  startFraction: number;
  reverse: boolean;
  trail: boolean;
}

const SANTA_FLEET: readonly SantaConfig[] = [
  {
    speed: 78,
    lane: 0.38,
    amplitude: 0.22,
    phase: 0,
    sizeFactor: 1,
    startFraction: 0.22,
    reverse: false,
    trail: true,
  },
  {
    speed: 112,
    lane: 0.2,
    amplitude: 0.12,
    phase: 1.7,
    sizeFactor: 0.78,
    startFraction: 0.65,
    reverse: true,
    trail: false,
  },
  {
    speed: 96,
    lane: 0.64,
    amplitude: 0.16,
    phase: 3.1,
    sizeFactor: 0.9,
    startFraction: 0.45,
    reverse: false,
    trail: false,
  },
  {
    speed: 140,
    lane: 0.5,
    amplitude: 0.25,
    phase: 4.4,
    sizeFactor: 0.72,
    startFraction: 0.85,
    reverse: true,
    trail: false,
  },
  {
    speed: 88,
    lane: 0.8,
    amplitude: 0.1,
    phase: 5.2,
    sizeFactor: 1.08,
    startFraction: 0.1,
    reverse: false,
    trail: false,
  },
  {
    speed: 130,
    lane: 0.3,
    amplitude: 0.2,
    phase: 2.3,
    sizeFactor: 0.76,
    startFraction: 0.55,
    reverse: true,
    trail: false,
  },
  {
    speed: 104,
    lane: 0.56,
    amplitude: 0.3,
    phase: 0.8,
    sizeFactor: 0.95,
    startFraction: 0.32,
    reverse: false,
    trail: false,
  },
];

function getSantaSize(config: SantaConfig): number {
  const viewportFactor = typeof window !== 'undefined' && window.innerWidth < 520 ? 0.78 : 1;
  return BASE_SANTA_SIZE * config.sizeFactor * viewportFactor;
}

function getFleetCount(level: number): number {
  if (level < CHAOS_THRESHOLDS.extraSantas) return 1;

  const extra = Math.min(level - CHAOS_THRESHOLDS.extraSantas, SANTA_COUNTS.length - 1);
  return SANTA_COUNTS[extra];
}

function FlyingSanta({
  config,
  level,
  index,
}: {
  config: SantaConfig;
  level: number;
  index: number;
}) {
  const initialSize = getSantaSize(config);
  const x = useMotionValue(-initialSize);
  const y = useMotionValue(
    typeof window !== 'undefined' ? window.innerHeight * config.lane : 200,
  );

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
    const size = getSantaSize(config);
    const travel = viewportWidth + size * 2;
    const currentLevel = Math.min(levelRef.current, MAX_CHAOS_LEVEL);
    const speed = config.speed + currentLevel * 3;
    const progress = (t * speed + viewportWidth * config.startFraction) % travel;
    const santaX = config.reverse ? viewportWidth + size - progress : progress - size;
    const santaY =
      viewportHeight * config.lane +
      Math.sin(t * 1.55 + config.phase) * Math.min(viewportHeight * config.amplitude, 190);

    x.set(santaX);
    y.set(santaY);

    const shouldLeaveTrail =
      levelRef.current >= CHAOS_THRESHOLDS.santaTrail &&
      (config.trail ||
        (levelRef.current >= CHAOS_THRESHOLDS.textStorm && index < 3));
    const trailDelay = Math.max(75, 110 - currentLevel * 2);

    if (shouldLeaveTrail && now - lastTrailAtRef.current > trailDelay) {
      lastTrailAtRef.current = now;
      const id = nextTrailIdRef.current;
      nextTrailIdRef.current += 1;

      const particle: TrailParticle = {
        id,
        x: santaX + size / 2 + randomBetween(-size * 0.22, size * 0.22),
        y: santaY + size / 2 + randomBetween(-size * 0.22, size * 0.22),
        emoji: pickRandom(TRAIL_EMOJIS),
        drift: randomBetween(-20, 20),
      };

      setTrail((previous) => [...previous.slice(-22), particle]);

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

  const size = getSantaSize(config);

  return (
    <>
      {level >= CHAOS_THRESHOLDS.santaTrail &&
        trail.map((particle) => (
          <span
            key={`${index}-${particle.id}`}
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

      <motion.div
        className="absolute left-0 top-0"
        style={{ x, y, scaleX: config.reverse ? -1 : 1 }}
      >
        <img
          src={`${import.meta.env.BASE_URL}santa.svg`}
          alt=""
          draggable={false}
          className="animate-santa-bob drop-shadow-[0_0_18px_rgba(255,255,255,0.35)]"
          style={{ width: size, height: size }}
        />
      </motion.div>
    </>
  );
}

export default function SantaClaus({ level }: { level: number }) {
  const fleet = SANTA_FLEET.slice(0, getFleetCount(level));

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden" aria-hidden="true">
      {fleet.map((config, index) => (
        <FlyingSanta key={config.startFraction} config={config} level={level} index={index} />
      ))}
    </div>
  );
}
