import type { CSSProperties } from 'react';

const TICKER_TEXT =
  '🎄 С НОВЫМ ГОДОМ! 🎁 НЕ НАЖИМАТЬ! ❄️ СНЕГ СЛОМАН! 🎅 ПОДАРКИ НЕ ВЫДАНЫ! ⭐ ХАОС БЛИЗКО! 🍊 МАНДАРИНЫ ЗАКОНЧИЛИСЬ! ';

export default function Ticker({ level }: { level: number }) {
  const duration = Math.max(9, 22 - (level - 8) * 2);

  return (
    <div className="chaos-ticker" aria-hidden="true">
      <div
        className="chaos-ticker__track"
        style={{ '--ticker-duration': `${duration}s` } as CSSProperties}
      >
        <span>{TICKER_TEXT}</span>
        <span>{TICKER_TEXT}</span>
      </div>
    </div>
  );
}
