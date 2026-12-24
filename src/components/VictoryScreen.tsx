import { useEffect, useState } from 'react';
import { MAX_CHAOS_LEVEL, VICTORY_LABEL, VICTORY_RESET_MS } from '../data/chaosConfig';
import { VICTORY_COMMENT } from '../data/comments';
import ChaosButton from './ChaosButton';
import CommentBubble from './CommentBubble';

type ShareStatus = 'idle' | 'copied' | 'error';

interface VictoryScreenProps {
  wins: number;
  bestClicks: number;
  onOpenMeme: () => void;
}

export default function VictoryScreen({ wins, bestClicks, onOpenMeme }: VictoryScreenProps) {
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(VICTORY_RESET_MS / 1000));
  const [shareStatus, setShareStatus] = useState<ShareStatus>('idle');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((previous) => Math.max(0, previous - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const handleShare = async () => {
    const shareData = {
      title: 'Кнопка «Не нажимать» — Новогодний Хаос',
      text: `Я победил кнопку «Не нажимать» и пережил ${MAX_CHAOS_LEVEL} уровней новогоднего хаоса! 🎄`,
      url: window.location.href,
    };

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if ((error as DOMException | undefined)?.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      setShareStatus('copied');
    } catch {
      setShareStatus('error');
    }

    window.setTimeout(() => setShareStatus('idle'), 2400);
  };

  const shareLabel =
    shareStatus === 'copied'
      ? 'Ссылка скопирована!'
      : shareStatus === 'error'
        ? 'Не удалось скопировать'
        : 'Поделиться результатом';

  return (
    <section className="flex w-full flex-col items-center gap-4 text-center sm:gap-5">
      <p className="text-xs uppercase tracking-[0.35em] text-emerald-200/80 sm:text-sm">Победа</p>

      <h1 className="font-display text-3xl font-black leading-tight text-white drop-shadow-[0_4px_0_rgba(27,127,59,0.8)] sm:text-5xl md:text-6xl">
        {VICTORY_LABEL}
      </h1>

      <p className="max-w-xl text-sm text-slate-100/85 sm:text-base">
        Ты пережил {MAX_CHAOS_LEVEL} уровней новогоднего хаоса. Кнопка сдалась и даже позеленела.
      </p>

      <div className="flex w-full justify-center pt-1">
        <CommentBubble text={VICTORY_COMMENT} glitch={false} />
      </div>

      <ChaosButton
        chaosLevel={0}
        phase="victory"
        variant="victory"
        label={VICTORY_LABEL}
        glitch={false}
        onClick={onOpenMeme}
      />

      <p className="max-w-md text-xs leading-relaxed text-slate-200/75 sm:text-sm">
        Нажми на зелёную кнопку — откроется видео-мем с танцующим Дедом Морозом. Полный сброс
        через <span className="font-semibold text-white">{secondsLeft} с</span>.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => void handleShare()}
          className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 sm:text-sm"
        >
          {shareLabel}
        </button>
      </div>

      {wins > 0 && (
        <p className="text-xs text-emerald-200/70">
          Побед за всё время: {wins} · Рекорд: {bestClicks} кликов
        </p>
      )}
    </section>
  );
}
