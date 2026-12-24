import { useRef } from 'react';
import { motion, useAnimationFrame, useMotionValue, useTransform } from 'framer-motion';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';

interface SnowballProps {
  level: number;
  clickCount: number;
}

const BASE_SIZE = 42;
const GROWTH_PER_CLICK = 9;
const MAX_SIZE = 168;

export default function Snowball({ level, clickCount }: SnowballProps) {
  const clicksOnStage = Math.max(0, clickCount - (CHAOS_THRESHOLDS.snowball - 1));
  const size = Math.min(MAX_SIZE, BASE_SIZE + clicksOnStage * GROWTH_PER_CLICK);

  const x = useMotionValue(-size);
  const rotate = useTransform(x, (value) => value * 0.8);
  const directionRef = useRef(1);
  const sizeRef = useRef(size);
  const levelRef = useRef(level);
  sizeRef.current = size;
  levelRef.current = level;

  useAnimationFrame((_, delta) => {
    const viewportWidth = window.innerWidth;
    const currentSize = sizeRef.current;
    const speed = 80 + levelRef.current * 12;
    let next = x.get() + (directionRef.current * speed * delta) / 1000;
    const rightEdge = viewportWidth - currentSize;
    const leftEdge = -currentSize * 0.4;

    if (next > rightEdge) {
      next = rightEdge;
      directionRef.current = -1;
    } else if (next < leftEdge) {
      next = leftEdge;
      directionRef.current = 1;
    }

    x.set(next);
  });

  return (
    <motion.div
      className="snowball"
      aria-hidden="true"
      style={{ x, rotate, width: size, height: size }}
    />
  );
}
