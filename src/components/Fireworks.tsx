import { useEffect, useRef } from 'react';
import { HOLIDAY_COLORS } from '../data/chaosConfig';

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

export default function Fireworks({ level }: { level: number }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const levelRef = useRef(level);
  levelRef.current = level;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = performance.now();
    let rocketTimer = 400;
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const explode = (rocket: Rocket) => {
      const count = 34 + Math.floor(Math.random() * 16);
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
        const speed = 1.4 + Math.random() * 3.4;
        sparks.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 48 + Math.random() * 34,
          color: rocket.color,
        });
      }
    };

    const tick = (now: number) => {
      const frame = Math.min(48, now - last) / 16.67;
      last = now;

      ctx.clearRect(0, 0, width, height);
      ctx.globalCompositeOperation = 'lighter';

      rocketTimer -= frame * 16.67;
      if (rocketTimer <= 0) {
        rocketTimer = Math.max(420, 800 + Math.random() * 900 - levelRef.current * 25);
        rockets.push({
          x: width * (0.1 + Math.random() * 0.8),
          y: height + 10,
          vx: (Math.random() - 0.5) * 1.2,
          vy: -(6 + Math.random() * 2.4),
          targetY: height * (0.12 + Math.random() * 0.35),
          color: HOLIDAY_COLORS[Math.floor(Math.random() * HOLIDAY_COLORS.length)],
        });
      }

      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const rocket = rockets[i];
        rocket.x += rocket.vx * frame;
        rocket.y += rocket.vy * frame;
        ctx.fillStyle = rocket.color;
        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (rocket.y <= rocket.targetY) {
          explode(rocket);
          rockets.splice(i, 1);
        }
      }

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        spark.life += frame;
        spark.vy += 0.045 * frame;
        spark.vx *= 0.985;
        spark.vy *= 0.985;
        spark.x += spark.vx * frame;
        spark.y += spark.vy * frame;

        const fade = Math.max(0, 1 - spark.life / spark.maxLife);
        ctx.globalAlpha = fade;
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(spark.x, spark.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (spark.life >= spark.maxLife) {
          sparks.splice(i, 1);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      raf = window.requestAnimationFrame(tick);
    };

    raf = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fireworks-canvas" aria-hidden="true" />;
}
