import { useEffect, useState } from 'react';
import { pickRandom } from '../utils/random';

const GLITCH_ICONS = ['🎄', '🎅', '🎁', '❄️'];
const LETTER_PATTERN = /[A-Za-zА-Яа-яЁё0-9]/;

function glitchText(text: string, intensity: number): string {
  return Array.from(text)
    .map((char) =>
      LETTER_PATTERN.test(char) && Math.random() < intensity ? pickRandom(GLITCH_ICONS) : char,
    )
    .join('');
}

interface GlitchTextProps {
  text: string;
  active: boolean;
  className?: string;
  intensity?: number;
}

export default function GlitchText({
  text,
  active,
  className,
  intensity = 0.09,
}: GlitchTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    setDisplay(text);
    if (!active) return undefined;

    const timer = window.setInterval(() => {
      setDisplay(Math.random() < 0.22 ? text : glitchText(text, intensity));
    }, 550);

    return () => window.clearInterval(timer);
  }, [text, active, intensity]);

  return (
    <span className={className} aria-label={text}>
      {display}
    </span>
  );
}
