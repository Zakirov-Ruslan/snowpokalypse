import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence } from 'framer-motion';
import AsciiArt from './components/AsciiArt';
import BackgroundAmbience from './components/BackgroundAmbience';
import BSOD from './components/BSOD';
import ChaosButton from './components/ChaosButton';
import ChaosOverlay from './components/ChaosOverlay';
import ClickStickers from './components/ClickStickers';
import CommentBubble from './components/CommentBubble';
import Credits from './components/Credits';
import CursorTrail from './components/CursorTrail';
import FakeToasts from './components/FakeToasts';
import Fireworks from './components/Fireworks';
import FrostEffect from './components/FrostEffect';
import Garland from './components/Garland';
import GlitchText from './components/GlitchText';
import GroundObjects from './components/GroundObjects';
import MirrorFragment from './components/MirrorFragment';
import SantaClaus from './components/SantaClaus';
import ScreenFlash from './components/ScreenFlash';
import ScreenNoise from './components/ScreenNoise';
import Snowball from './components/Snowball';
import Snowdrift from './components/Snowdrift';
import SnowEffect from './components/SnowEffect';
import Ticker from './components/Ticker';
import VictoryScreen from './components/VictoryScreen';
import {
  CHAOS_LEVEL_TITLES,
  CHAOS_THRESHOLDS,
  MAIN_BUTTON_LABEL,
  MAX_CHAOS_LEVEL,
  REPOSITORY_URL,
  VICTORY_VIDEO_URL,
} from './data/chaosConfig';
import { useChaosLevel } from './hooks/useChaosLevel';
import { useCursorStyle } from './hooks/useCursorStyle';
import { useJingle } from './hooks/useJingle';
import { useKonamiCode } from './hooks/useKonamiCode';
import { usePersistentStats } from './hooks/usePersistentStats';
import { downloadPostcard } from './utils/postcard';

function getHint(level: number): string {
  if (level === 0) return 'Только не нажимай. Серьёзно.';
  if (level <= 2) return 'Снег пошёл... но это ещё не повод останавливаться.';
  if (level === 3) return 'Кажется, экран немного наклонился.';
  if (level === 4) return 'Конфетти! Кнопка уже нервничает.';
  if (level <= 8) return 'Кнопка убегает. Но ты можешь её догнать.';
  if (level === 9) return 'Она телепортируется. Удачи, смельчак.';
  if (level === 10) return 'Дед Мороз привёл друзей. Их всё больше...';
  if (level <= 12) return 'Эмодзи, игрушки, гирлянды — экран уже не разобрать.';
  if (level === 13) return 'Цвета плывут, буквы дрожат. Держись!';
  return 'Финальная стадия. Обратного пути нет.';
}

export default function App() {
  const { clickCount, chaosLevel, comments, phase, handleClick, addTaunt, addEscapeTaunt } =
    useChaosLevel();
  const { stats, recordWin } = usePersistentStats();
  const { muted, toggleMuted, startAudio, playClick, playBsod, playVictory } = useJingle(chaosLevel);

  const [santaMode, setSantaMode] = useState(false);
  const [giftClaimed, setGiftClaimed] = useState(false);
  const [dipping, setDipping] = useState(false);
  const commentStackRef = useRef<HTMLDivElement>(null);

  const chaosVisible = !santaMode && phase !== 'bsod';
  const playingChaos = !santaMode && phase === 'playing';

  const glitchActive =
    !santaMode && phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.glitchText;
  const tilted = !santaMode && phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.tilt;
  const swayActive = tilted && chaosLevel >= CHAOS_THRESHOLDS.tiltSway;
  const dipActive = tilted && dipping;
  const glitchIntensity =
    chaosLevel >= CHAOS_THRESHOLDS.overload
      ? 0.26
      : chaosLevel >= CHAOS_THRESHOLDS.emojiStorm
        ? 0.16
        : 0.09;
  const tiltDegrees =
    chaosLevel >= CHAOS_THRESHOLDS.overload
      ? -5
      : chaosLevel >= CHAOS_THRESHOLDS.colorWash
        ? -4
        : -2.5;
  const tiltScale =
    chaosLevel >= CHAOS_THRESHOLDS.overload
      ? 1.1
      : chaosLevel >= CHAOS_THRESHOLDS.colorWash
        ? 1.08
        : 1.04;
  const shakeClass =
    !santaMode && phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.overload
      ? 'chaos-shake-extreme'
      : !santaMode && phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.screenShake
        ? 'chaos-shake'
        : '';

  useCursorStyle(
    !santaMode && phase !== 'bsod' && chaosLevel >= CHAOS_THRESHOLDS.treeCursor,
  );

  const toggleSantaMode = useCallback(() => {
    setSantaMode((previous) => !previous);
    setGiftClaimed(false);
  }, []);
  useKonamiCode(toggleSantaMode);

  useEffect(() => {
    if (phase === 'victory') {
      recordWin(clickCount);
    }
  }, [phase, clickCount, recordWin]);

  useEffect(() => {
    if (phase === 'bsod') {
      playBsod();
    } else if (phase === 'victory') {
      playVictory();
    }
  }, [phase, playBsod, playVictory]);

  useEffect(() => {
    const stack = commentStackRef.current;
    if (stack) {
      stack.scrollTo({ top: stack.scrollHeight, behavior: 'smooth' });
    }
  }, [comments.length, santaMode]);

  useEffect(() => {
    if (!playingChaos || chaosLevel < CHAOS_THRESHOLDS.tiltSway) return undefined;

    setDipping(true);
    const timer = window.setTimeout(() => setDipping(false), 180);
    return () => window.clearTimeout(timer);
  }, [clickCount, chaosLevel, playingChaos]);

  const handleButtonClick = useCallback(() => {
    startAudio();
    playClick();
    handleClick();
  }, [handleClick, playClick, startAudio]);

  const handleVictoryMeme = useCallback(() => {
    window.open(VICTORY_VIDEO_URL, '_blank', 'noopener,noreferrer');
  }, []);

  const handleGift = useCallback(() => {
    downloadPostcard();
    setGiftClaimed(true);
  }, []);

  const levelTitle = CHAOS_LEVEL_TITLES[chaosLevel] ?? CHAOS_LEVEL_TITLES[0];

  return (
    <div
      className={`relative min-h-[100dvh] w-full overflow-hidden transition-colors duration-500 ${
        santaMode ? 'bg-red-700' : 'holiday-bg'
      }`}
    >
      {chaosVisible && chaosLevel >= CHAOS_THRESHOLDS.twinklingStars && (
        <BackgroundAmbience level={chaosLevel} />
      )}

      <SnowEffect level={chaosLevel} clickCount={clickCount} phase={phase} />

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.snowdrift && (
        <Snowdrift level={chaosLevel} />
      )}

      {chaosVisible && chaosLevel >= CHAOS_THRESHOLDS.fireworks && (
        <Fireworks level={chaosLevel} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.topFrost && (
        <FrostEffect level={chaosLevel} />
      )}

      {chaosVisible && chaosLevel >= CHAOS_THRESHOLDS.groundObjects && (
        <GroundObjects level={chaosLevel} />
      )}

      {phase !== 'bsod' && chaosLevel >= CHAOS_THRESHOLDS.santa && (
        <SantaClaus level={chaosLevel} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.snowball && (
        <Snowball level={chaosLevel} clickCount={clickCount} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.crtNoise && (
        <ScreenNoise level={chaosLevel} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.mirrorFragment && (
        <MirrorFragment level={chaosLevel} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.whiteFlash && <ScreenFlash />}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.cursorFootprints && (
        <CursorTrail level={chaosLevel} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.glassPrints && (
        <ClickStickers level={chaosLevel} clickCount={clickCount} />
      )}

      {phase !== 'bsod' && chaosLevel >= CHAOS_THRESHOLDS.garlands && (
        <Garland level={chaosLevel} />
      )}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.ticker && <Ticker level={chaosLevel} />}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.credits && <Credits />}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.asciiArt && <AsciiArt />}

      {playingChaos && chaosLevel >= CHAOS_THRESHOLDS.fakeToasts && (
        <FakeToasts level={chaosLevel} />
      )}

      <button
        type="button"
        onClick={toggleMuted}
        aria-label={muted ? 'Включить звук' : 'Выключить звук'}
        title={muted ? 'Включить звук' : 'Выключить звук'}
        className="fixed right-3 top-8 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-base backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 sm:right-5 sm:top-10"
      >
        {muted ? '🔇' : '🔊'}
      </button>

      <a
        href={REPOSITORY_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Исходный код на GitHub"
        title="Исходный код на GitHub"
        className="fixed right-14 top-8 z-40 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/90 backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 sm:right-16 sm:top-10"
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="currentColor">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.35.78 1.05.78 2.12 0 1.53-.01 2.77-.01 3.15 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
        </svg>
      </a>

      {phase === 'bsod' && <BSOD />}

      <main
        className={`relative z-30 flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-4 py-8 sm:py-10 ${shakeClass}`}
      >
        <div
          className={`flex w-full max-w-3xl flex-col items-center gap-4 transition-transform duration-700 ease-out sm:gap-5 ${
            playingChaos && chaosLevel >= CHAOS_THRESHOLDS.colorInvert ? 'chaos-invert' : ''
          } ${swayActive ? 'chaos-sway' : ''} ${dipActive ? 'chaos-dip' : ''}`}
          style={
            {
              transform: tilted
                ? `rotate(${tiltDegrees}deg) scale(${tiltScale})`
                : 'rotate(0deg) scale(1)',
              '--stage-tilt': `${tiltDegrees}deg`,
              '--stage-scale': tiltScale,
            } as CSSProperties
          }
        >
          {phase === 'victory' ? (
            <VictoryScreen
              wins={stats.wins}
              bestClicks={stats.bestClicks}
              onOpenMeme={handleVictoryMeme}
            />
          ) : santaMode ? (
            <section className="flex w-full flex-col items-center gap-5 text-center">
              <p className="text-xs uppercase tracking-[0.35em] text-red-100/80 sm:text-sm">
                Секретный режим
              </p>
              <h1 className="font-display text-3xl font-black leading-tight text-white drop-shadow-[0_4px_0_rgba(127,29,29,0.8)] sm:text-5xl md:text-6xl">
                🎅 Режим Деда Мороза
              </h1>
              <p className="max-w-xl text-sm text-red-50/90 sm:text-base">
                {giftClaimed
                  ? 'Открытка скачана! Загляни в папку загрузок.'
                  : 'Весь экран в красном, а кнопка теперь дарит подарок. Нажми на неё!'}
              </p>

              <ChaosButton
                chaosLevel={0}
                phase="playing"
                variant="victory"
                label="🎁 Забрать подарок"
                glitch={false}
                onClick={handleGift}
              />

              <button
                type="button"
                onClick={() => setSantaMode(false)}
                className="rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 sm:text-sm"
              >
                Вернуться к хаосу
              </button>
              <p className="text-[11px] text-red-100/70 sm:text-xs">
                ↑↑↓↓←→←→BA — переключить режим
              </p>
            </section>
          ) : (
            <section
              className={`flex w-full flex-col items-center gap-4 sm:gap-5 ${
                playingChaos && chaosLevel >= CHAOS_THRESHOLDS.capsText ? 'chaos-caps' : ''
              }`}
            >
              <header className="flex flex-col items-center gap-1.5 text-center sm:gap-2">
                <p className="text-[10px] uppercase tracking-[0.35em] text-red-200/80 sm:text-xs">
                  Новогодний хаос
                </p>
                <h1
                  className={`font-display text-2xl font-black leading-tight text-white drop-shadow-[0_4px_0_rgba(214,40,40,0.85)] sm:text-4xl md:text-5xl ${
                    playingChaos && chaosLevel >= CHAOS_THRESHOLDS.chromatic
                      ? 'chaos-chromatic'
                      : ''
                  }`}
                >
                  <GlitchText
                    text="🎄 Кнопка «Не нажимать»"
                    active={glitchActive}
                    intensity={glitchIntensity}
                  />
                </h1>
                <p className="max-w-xl text-xs text-slate-200/80 sm:text-sm md:text-base">
                  <GlitchText
                    text="Каждое нажатие приближает тебя к праздничному апокалипсису."
                    active={glitchActive}
                    intensity={glitchIntensity}
                  />
                </p>
              </header>

              <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] font-semibold sm:text-xs">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  Нажатий: <span className="text-amber-300">{clickCount}</span>
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  Уровень хаоса: <span className="text-red-300">{chaosLevel}</span> /{' '}
                  {MAX_CHAOS_LEVEL}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1.5 backdrop-blur">
                  <GlitchText
                    text={levelTitle}
                    active={glitchActive}
                    intensity={glitchIntensity}
                  />
                </span>
              </div>

              <div
                className="h-1.5 w-56 overflow-hidden rounded-full bg-white/10 sm:w-72"
                role="progressbar"
                aria-label="Уровень хаоса"
                aria-valuemin={0}
                aria-valuemax={MAX_CHAOS_LEVEL}
                aria-valuenow={chaosLevel}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 transition-all duration-500"
                  style={{ width: `${(chaosLevel / MAX_CHAOS_LEVEL) * 100}%` }}
                />
              </div>

              <div
                ref={commentStackRef}
                className="comment-scroll -mx-2 flex max-h-[24vh] min-h-[72px] w-[calc(100%+1rem)] flex-col overflow-y-auto px-2 pb-2 sm:max-h-[32vh] sm:min-h-[100px]"
              >
                <div className="mt-auto flex flex-col gap-2">
                  <AnimatePresence initial={false}>
                    {comments.map((comment, index) => (
                      <CommentBubble
                        key={comment}
                        text={comment}
                        glitch={glitchActive}
                        glitchIntensity={glitchIntensity}
                        isLatest={index === comments.length - 1}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {phase === 'playing' && chaosLevel >= CHAOS_THRESHOLDS.emojiStorm && (
                <ChaosOverlay level={chaosLevel} />
              )}

              <ChaosButton
                chaosLevel={chaosLevel}
                phase={phase}
                label={MAIN_BUTTON_LABEL}
                glitch={glitchActive}
                glitchIntensity={glitchIntensity}
                onClick={handleButtonClick}
                onFakeClick={addTaunt}
                onEscape={addEscapeTaunt}
              />

              <p className="max-w-md text-center text-[11px] text-slate-300/70 sm:text-xs">
                <GlitchText
                  text={getHint(chaosLevel)}
                  active={glitchActive}
                  intensity={glitchIntensity}
                />
              </p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
