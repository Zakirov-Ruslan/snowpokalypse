import { useEffect, useState } from 'react';
import { BSOD_DURATION_MS } from '../data/chaosConfig';

const BAR_WIDTH = 17;

export default function BSOD() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const percent = Math.min(100, ((now - start) / BSOD_DURATION_MS) * 100);
      setProgress(percent);
      if (percent < 100) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const percent = Math.floor(progress);
  const filled = Math.round((progress / 100) * BAR_WIDTH);
  const empty = Math.max(0, BAR_WIDTH - filled);
  const bar = `${'='.repeat(filled)}${empty > 0 ? '>' : ''}${' '.repeat(Math.max(0, empty - 1))}`;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed inset-0 z-[60] flex flex-col justify-center overflow-y-auto bg-[#0078D7] p-6 text-white sm:p-12 md:p-20"
    >
      <span
        className="pointer-events-none absolute left-6 top-6 text-4xl sm:text-5xl"
        aria-hidden="true"
      >
        🎄
      </span>
      <span
        className="pointer-events-none absolute bottom-6 right-8 text-4xl sm:text-5xl"
        aria-hidden="true"
      >
        🎅
      </span>

      <div className="mx-auto w-full max-w-4xl space-y-5 sm:space-y-6">
        <p className="text-7xl font-light leading-none sm:text-8xl md:text-9xl">:(</p>
        <p className="text-xl leading-relaxed sm:text-2xl md:text-3xl">
          Your PC ran into a problem and needs to restart.
        </p>
        <p className="text-lg sm:text-xl md:text-2xl">
          Error code: <span className="font-semibold">TOO_MUCH_HOLIDAY_CHEER</span>
        </p>
        <div className="space-y-1.5 text-base leading-relaxed sm:text-lg md:text-xl">
          <p>Если вы хотите узнать больше, можете поискать в интернете:</p>
          <p className="font-semibold">"0xНОВЫЙ_ГОД_2027"</p>
        </div>
        <p
          className="whitespace-pre font-mono text-sm sm:text-xl md:text-2xl"
          aria-label={`Загрузка ${percent}% complete`}
        >
          {`[${bar}] ${percent}% complete`}
        </p>
        <p className="font-mono text-sm opacity-80 sm:text-base">Press F to pay respects</p>
      </div>
    </div>
  );
}
