import { useCallback, useEffect, useRef, useState } from 'react';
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

interface ChaosButtonProps {
  chaosLevel: number;
  phase: ChaosPhase;
  label: string;
  glitch: boolean;
  glitchIntensity?: number;
  variant?: 'danger' | 'victory';
  onClick: () => void;
}

const TOUCH_ESCAPE_DELAY_MS = 240;

export default function ChaosButton({
  chaosLevel,
  phase,
  label,
  glitch,
  glitchIntensity = 0.09,
  variant = 'danger',
  onClick,
}: ChaosButtonProps) {
  const anchorRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef<Offset>({ x: 0, y: 0 });
  const lastDodgeAtRef = useRef(0);
  const touchTimerRef = useRef<number | null>(null);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });

  const canEscape = phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.escape;
  const aggressive = chaosLevel >= CHAOS_THRESHOLDS.aggressiveEscape;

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
    },
    [],
  );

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

      setOffsetSafe({
        x: targetX - baseCenterX,
        y: targetY - baseCenterY,
      });
    },
    [aggressive, canEscape, chaosLevel, setOffsetSafe],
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

  return (
    <div
      ref={anchorRef}
      className="pointer-events-none relative z-50 inline-flex max-w-full justify-center"
    >
      <motion.button
        type="button"
        aria-label={label}
        disabled={phase === 'bsod'}
        animate={{ x: offset.x, y: offset.y }}
        transition={canEscape ? escapeTransition : { type: 'spring', stiffness: 300, damping: 26 }}
        onMouseEnter={handleMouseEnter}
        onTouchStart={handleTouchStart}
        onClick={handleClick}
        className={`chaos-button group pointer-events-auto relative inline-flex max-w-[calc(100vw-2rem)] select-none items-center justify-center rounded-2xl border-4 px-6 py-4 text-center font-display text-base font-black leading-tight tracking-wide text-white outline-none transition-colors duration-300 focus-visible:ring-4 focus-visible:ring-amber-300/80 disabled:cursor-default sm:px-10 sm:py-6 sm:text-2xl md:text-3xl ${variantClasses}`}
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
    </div>
  );
}
