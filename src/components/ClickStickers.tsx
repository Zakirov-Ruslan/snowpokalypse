import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';
import { pickRandom, randomBetween } from '../utils/random';

const STICKER_EMOJIS = ['🎄', '🎁', '⭐', '🔔', '❄️', '🍬', '🧦', '🎅', '🍊'] as const;
const MAX_STICKERS = 25;
const PRINT_TTL_MS = 3600;

interface Print {
  id: number;
  x: number;
  y: number;
}

interface Sticker {
  id: number;
  x: number;
  y: number;
  emoji: string;
  rotation: number;
  size: number;
}

interface ClickStickersProps {
  level: number;
  clickCount: number;
}

export default function ClickStickers({ level, clickCount }: ClickStickersProps) {
  const showPrints = level >= CHAOS_THRESHOLDS.glassPrints;
  const showStickers = level >= CHAOS_THRESHOLDS.stickers;

  const [prints, setPrints] = useState<Print[]>([]);
  const [stickers, setStickers] = useState<Sticker[]>([]);
  const nextIdRef = useRef(0);
  const timersRef = useRef<number[]>([]);
  const showPrintsRef = useRef(showPrints);
  const showStickersRef = useRef(showStickers);
  showPrintsRef.current = showPrints;
  showStickersRef.current = showStickers;

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const id = nextIdRef.current;
      nextIdRef.current += 1;

      if (showPrintsRef.current) {
        const print: Print = { id, x: event.clientX, y: event.clientY };
        setPrints((previous) => [...previous.slice(-18), print]);

        const timer = window.setTimeout(() => {
          setPrints((previous) => previous.filter((item) => item.id !== id));
          timersRef.current = timersRef.current.filter((item) => item !== timer);
        }, PRINT_TTL_MS);
        timersRef.current.push(timer);
      }

      if (showStickersRef.current) {
        const sticker: Sticker = {
          id,
          x: event.clientX + randomBetween(-34, 34),
          y: event.clientY + randomBetween(-34, 34),
          emoji: pickRandom(STICKER_EMOJIS),
          rotation: randomBetween(-30, 30),
          size: randomBetween(30, 52),
        };
        setStickers((previous) => [...previous, sticker].slice(-MAX_STICKERS));
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      timersRef.current.forEach((timer) => window.clearTimeout(timer));
      timersRef.current = [];
    };
  }, []);

  useEffect(() => {
    if (clickCount === 0) {
      setStickers([]);
      setPrints([]);
    }
  }, [clickCount]);

  return (
    <div className="click-stickers" aria-hidden="true">
      {prints.map((print) => (
        <span
          key={`print-${print.id}`}
          className="glass-print"
          style={
            {
              left: print.x,
              top: print.y,
              '--print-ttl': `${PRINT_TTL_MS}ms`,
            } as CSSProperties
          }
        />
      ))}
      {stickers.map((sticker) => (
        <span
          key={`sticker-${sticker.id}`}
          className="click-sticker"
          style={
            {
              left: sticker.x,
              top: sticker.y,
              fontSize: `${sticker.size}px`,
              '--sticker-rot': `${sticker.rotation}deg`,
            } as CSSProperties
          }
        >
          {sticker.emoji}
        </span>
      ))}
    </div>
  );
}
