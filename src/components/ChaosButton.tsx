import { useCallback, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { motion } from 'framer-motion';
import {
  CHAOS_THRESHOLDS,
  ESCAPE_COOLDOWN_MS,
  type ChaosPhase,
} from '../data/chaosConfig';
import { clamp, randomBetween } from '../utils/random';
import GlitchText from './GlitchText';

interface Offset {
  x: number;
  y: number;
}

interface Ghost {
  id: number;
  x: number;
  y: number;
  dust: boolean;
}

interface ChaosButtonProps {
  chaosLevel: number;
  phase: ChaosPhase;
  label: string;
  glitch: boolean;
  glitchIntensity?: number;
  variant?: 'danger' | 'victory';
  onClick: () => void;
  onFakeClick?: () => void;
}

interface FakeButtonCloneProps {
  index: number;
  label: string;
  anchorRef: RefObject<HTMLDivElement>;
  chaosLevel: number;
  onTaunt: () => void;
}

const TOUCH_ESCAPE_DELAY_MS = 240;

const DUST_OFFSETS = [
  { x: -28, y: -16 },
  { x: 26, y: -18 },
  { x: -18, y: 22 },
  { x: 30, y: 16 },
  { x: 2, y: -30 },
  { x: -34, y: 4 },
] as const;

function getInitialCloneOffset(index: number): Offset {
  const angle = 0.9 + index * 2.2;
  const radius = 150 + index * 40;
  return { x: Math.cos(angle) * radius * 1.25, y: Math.sin(angle) * radius * 0.75 };
}

function FakeButtonClone({
  index,
  label,
  anchorRef,
  chaosLevel,
  onTaunt,
}: FakeButtonCloneProps) {
  const [offset, setOffset] = useState<Offset>(() => getInitialCloneOffset(index));
  const offsetRef = useRef(offset);
  offsetRef.current = offset;
  const lastJumpRef = useRef(0);

  const jump = useCallback(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;

    const now = performance.now();
    if (now - lastJumpRef.current < 260) return;
    lastJumpRef.current = now;

    const rect = anchor.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const marginX = 92;
    const marginY = 70;
    const maxX = Math.max(marginX, window.innerWidth - marginX);
    const maxY = Math.max(marginY, window.innerHeight - marginY);
    const currentX = centerX + offsetRef.current.x;
    const currentY = centerY + offsetRef.current.y;

    let targetX = currentX;
    let targetY = currentY;
    let bestDistance = -1;

    for (let attempt = 0; attempt < 14; attempt += 1) {
      const candidateX = randomBetween(marginX, maxX);
      const candidateY = randomBetween(marginY, maxY);
      const clearance = Math.hypot(candidateX - centerX, candidateY - centerY);
      if (clearance < 120) continue;

      const distance = Math.hypot(candidateX - currentX, candidateY - currentY);
      if (distance > bestDistance) {
        bestDistance = distance;
        targetX = candidateX;
        targetY = candidateY;
      }
    }

    setOffset({ x: targetX - centerX, y: targetY - centerY });
  }, [anchorRef]);

  const handleClick = () => {
    onTaunt();
    jump();
  };

  return (
    <motion.div
      className="pointer-events-none absolute left-1/2 top-1/2 z-40"
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 320 + chaosLevel * 12, damping: 28 }}
    >
      <button
        type="button"
        aria-label={`Кнопка-обманка: ${label}`}
        onMouseEnter={jump}
        onClick={handleClick}
        className="pointer-events-auto -translate-x-1/2 -translate-y-1/2 cursor-pointer select-none whitespace-nowrap rounded-xl border-2 border-red-300/60 bg-gradient-to-b from-red-500/85 via-red-600/85 to-red-700/85 px-4 py-2.5 font-display text-xs font-black tracking-wide text-white opacity-70 shadow-[0_6px_0_#7f1d1d,0_12px_26px_rgba(220,38,38,0.4)] transition-opacity hover:opacity-95 focus-visible:opacity-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/70 sm:text-sm"
      >
        {label}
      </button>
    </motion.div>
  );
}

export default function ChaosButton({
  chaosLevel,
  phase,
  label,
  glitch,
  glitchIntensity = 0.09,
  variant = 'danger',
  onClick,
  onFakeClick,
}: ChaosButtonProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef<Offset>({ x: 0, y: 0 });
  const lastDodgeAtRef = useRef(0);
  const touchTimerRef = useRef<number | null>(null);
  const ghostIdRef = useRef(0);
  const ghostTimersRef = useRef<number[]>([]);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
  const [ghosts, setGhosts] = useState<Ghost[]>([]);

  const canEscape = phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.escape;
  const aggressive = chaosLevel >= CHAOS_THRESHOLDS.aggressiveEscape;
  const chromatic =
    phase === 'playing' && variant === 'danger' && chaosLevel >= CHAOS_THRESHOLDS.chromatic;
  const cloneCount =
    phase === 'playing' && variant === 'danger'
      ? Math.min(Math.max(chaosLevel - CHAOS_THRESHOLDS.fakeButtons + 1, 0), 3)
      : 0;

  const setOffsetSafe = useCallback((next: Offset) => {
    offsetRef.current = next;
    setOffset(next);
  }, []);

  useEffect(() => {
    if (!canEscape) {
      setOffsetSafe({ x: 0, y: 0 });
    }
  }, [canEscape, setOffsetSafe]);

  useEffect(
    () => () => {
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
      }
      ghostTimersRef.current.forEach((timer) => window.clearTimeout(timer));
      ghostTimersRef.current = [];
    },
    [],
  );

  const spawnGhost = useCallback((previous: Offset, dust: boolean) => {
    const id = ghostIdRef.current;
    ghostIdRef.current += 1;
    setGhosts((existing) => [...existing.slice(-3), { id, x: previous.x, y: previous.y, dust }]);

    const timer = window.setTimeout(() => {
      setGhosts((existing) => existing.filter((ghost) => ghost.id !== id));
      ghostTimersRef.current = ghostTimersRef.current.filter((item) => item !== timer);
    }, 560);
    ghostTimersRef.current.push(timer);
  }, []);

  const dodge = useCallback(
    (force = false) => {
      if (!canEscape) return;

      // The anchor stays in normal flow, so its rect is always the un-translated base position.
      const anchor = anchorRef.current;
      if (!anchor) return;

      const now = performance.now();
      const cooldown = aggressive ? ESCAPE_COOLDOWN_MS.aggressive : ESCAPE_COOLDOWN_MS.normal;
      if (!force && now - lastDodgeAtRef.current < cooldown) return;
      lastDodgeAtRef.current = now;

      const rect = anchor.getBoundingClientRect();
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      // Extra inset keeps the button on screen even when the stage is tilted, scaled and shaken.
      const edgeInset =
        chaosLevel >= CHAOS_THRESHOLDS.overload
          ? 64
          : chaosLevel >= CHAOS_THRESHOLDS.colorWash
            ? 52
            : 32;
      const marginX = rect.width / 2 + edgeInset;
      const marginY = rect.height / 2 + edgeInset;
      const baseCenterX = rect.left + rect.width / 2;
      const baseCenterY = rect.top + rect.height / 2;
      const currentCenterX = baseCenterX + offsetRef.current.x;
      const currentCenterY = baseCenterY + offsetRef.current.y;

      const maxX = Math.max(marginX, viewportWidth - marginX);
      const maxY = Math.max(marginY, viewportHeight - marginY);

      let targetX = currentCenterX;
      let targetY = currentCenterY;
      let bestDistance = -1;

      if (aggressive) {
        // Teleport somewhere random, preferring a point far from the current one.
        const minJump = Math.min(viewportWidth, viewportHeight) * 0.28;

        for (let attempt = 0; attempt < 12; attempt += 1) {
          const candidateX = randomBetween(marginX, maxX);
          const candidateY = randomBetween(marginY, maxY);
          const distance = Math.hypot(candidateX - currentCenterX, candidateY - currentCenterY);

          if (distance > bestDistance) {
            bestDistance = distance;
            targetX = candidateX;
            targetY = candidateY;
          }
          if (distance >= minJump) break;
        }
      } else {
        for (let attempt = 0; attempt < 16; attempt += 1) {
          const angle = randomBetween(0, Math.PI * 2);
          const distance = randomBetween(50, 150);
          const candidateX = clamp(currentCenterX + Math.cos(angle) * distance, marginX, maxX);
          const candidateY = clamp(currentCenterY + Math.sin(angle) * distance, marginY, maxY);
          const actualDistance = Math.hypot(candidateX - currentCenterX, candidateY - currentCenterY);

          if (actualDistance > bestDistance) {
            bestDistance = actualDistance;
            targetX = candidateX;
            targetY = candidateY;
          }
          if (actualDistance >= 50) break;
        }
      }

      const previousOffset = offsetRef.current;

      if (chaosLevel >= CHAOS_THRESHOLDS.buttonGhost) {
        spawnGhost(previousOffset, chaosLevel >= CHAOS_THRESHOLDS.dustTrail);
      }

      setOffsetSafe({
        x: targetX - baseCenterX,
        y: targetY - baseCenterY,
      });
    },
    [aggressive, canEscape, chaosLevel, setOffsetSafe, spawnGhost],
  );

  const handleMouseEnter = () => {
    dodge();
  };

  const handleTouchStart = () => {
    if (!canEscape) return;

    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
    }

    // Let the tap produce a click first, then run away — mobile keeps being playable.
    touchTimerRef.current = window.setTimeout(() => {
      touchTimerRef.current = null;
      dodge(true);
    }, TOUCH_ESCAPE_DELAY_MS);
  };

  const handleClick = () => {
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }

    onClick();

    if (canEscape) {
      dodge(true);
    }
  };

  const escapeTransition = aggressive
    ? { duration: 0.12, ease: 'easeOut' as const }
    : { type: 'spring' as const, stiffness: 520, damping: 30, mass: 0.6 };

  const variantClasses =
    variant === 'victory'
      ? 'border-emerald-200/80 bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 shadow-[0_10px_0_#065f2e,0_22px_45px_rgba(16,185,129,0.5)]'
      : 'border-red-300/70 bg-gradient-to-b from-red-500 via-red-600 to-red-700 shadow-[0_10px_0_#7f1d1d,0_22px_45px_rgba(220,38,38,0.55)]';

  const ghostButtonClasses = `pointer-events-none inline-flex select-none items-center justify-center whitespace-nowrap rounded-2xl border-4 px-6 py-4 font-display text-base font-black leading-tight tracking-wide text-white sm:px-10 sm:py-6 sm:text-2xl md:text-3xl ${variantClasses}`;

  return (
    <div
      ref={anchorRef}
      className="pointer-events-none relative z-50 inline-flex max-w-full justify-center"
    >
      {ghosts.map((ghost) => (
        <span
          key={`ghost-${ghost.id}`}
          className="button-ghost-anchor"
          style={{ transform: `translate3d(${ghost.x}px, ${ghost.y}px, 0)` }}
          aria-hidden="true"
        >
          <span className={ghostButtonClasses}>{label}</span>
          {ghost.dust &&
            DUST_OFFSETS.map((dust, dustIndex) => (
              <span
                key={dustIndex}
                className="button-dust"
                style={
                  {
                    '--dust-x': `${dust.x}px`,
                    '--dust-y': `${dust.y}px`,
                  } as CSSProperties
                }
              />
            ))}
        </span>
      ))}

      <motion.button
        type="button"
        aria-label={label}
        disabled={phase === 'bsod'}
        animate={{ x: offset.x, y: offset.y }}
        transition={canEscape ? escapeTransition : { type: 'spring', stiffness: 300, damping: 26 }}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleTouchStart}
        onClick={handleClick}
        className={`chaos-button group pointer-events-auto relative inline-flex max-w-[calc(100vw-2rem)] select-none items-center justify-center rounded-2xl border-4 px-6 py-4 text-center font-display text-base font-black leading-tight tracking-wide text-white outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-amber-300/80 disabled:cursor-default sm:px-10 sm:py-6 sm:text-2xl md:text-3xl ${variantClasses} ${
          chromatic ? 'chaos-chromatic' : ''
        }`}
      >
        <span
          className={`inline-block transition-transform duration-150 group-hover:scale-[1.02] group-active:scale-95 ${
            variant === 'danger' && chaosLevel >= CHAOS_THRESHOLDS.buttonJitter
              ? 'button-jitter'
              : ''
          }`}
        >
          <GlitchText text={label} active={glitch} intensity={glitchIntensity} />
        </span>
      </motion.button>

      {Array.from({ length: cloneCount }, (_, index) => (
        <FakeButtonClone
          key={index}
          index={index}
          label={label}
          anchorRef={anchorRef}
          chaosLevel={chaosLevel}
          onTaunt={() => onFakeClick?.()}
        />
      ))}
    </div>
  );
}
