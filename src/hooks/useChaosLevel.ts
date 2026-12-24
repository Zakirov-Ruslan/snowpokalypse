import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BSOD_DURATION_MS,
  MAX_CHAOS_LEVEL,
  VICTORY_RESET_MS,
  type ChaosPhase,
} from '../data/chaosConfig';
import {
  CLICK_COMMENTS,
  ESCAPE_TAUNTS,
  FAKE_BUTTON_COMMENTS,
  VICTORY_COMMENT,
} from '../data/comments';
import { shuffle } from '../utils/random';

function createDeck(): string[] {
  return shuffle(CLICK_COMMENTS);
}

export function useChaosLevel() {
  const [clickCount, setClickCount] = useState(0);
  const [comments, setComments] = useState<string[]>([]);
  const [phase, setPhase] = useState<ChaosPhase>('playing');

  const countRef = useRef(0);
  const phaseRef = useRef<ChaosPhase>('playing');
  const deckRef = useRef<string[]>(createDeck());
  const tauntIndexRef = useRef(0);
  const escapeTauntIndexRef = useRef(0);
  const lastEscapeTauntAtRef = useRef(0);

  const chaosLevel = Math.min(clickCount, MAX_CHAOS_LEVEL);

  const setPhaseSafe = useCallback((next: ChaosPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const addTaunt = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    const taunt = FAKE_BUTTON_COMMENTS[tauntIndexRef.current % FAKE_BUTTON_COMMENTS.length];
    tauntIndexRef.current += 1;
    setComments((previous) => [...previous, taunt]);
  }, []);

  const addEscapeTaunt = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    const now = performance.now();
    if (now - lastEscapeTauntAtRef.current < 2200) return;
    lastEscapeTauntAtRef.current = now;

    const taunt = ESCAPE_TAUNTS[escapeTauntIndexRef.current % ESCAPE_TAUNTS.length];
    escapeTauntIndexRef.current += 1;
    setComments((previous) => [...previous, taunt]);
  }, []);

  const handleClick = useCallback(() => {
    if (phaseRef.current !== 'playing') return;

    const nextCount = countRef.current + 1;
    countRef.current = nextCount;
    setClickCount(nextCount);

    if (nextCount <= MAX_CHAOS_LEVEL) {
      if (deckRef.current.length === 0) {
        deckRef.current = createDeck();
      }
      const comment = deckRef.current.pop() ?? CLICK_COMMENTS[0];
      setComments((previous) => [...previous, comment]);
    }

    if (nextCount >= MAX_CHAOS_LEVEL) {
      setPhaseSafe('bsod');
    }
  }, [setPhaseSafe]);

  useEffect(() => {
    if (phase === 'bsod') {
      const timer = window.setTimeout(() => {
        setComments((previous) => [...previous, VICTORY_COMMENT]);
        setPhaseSafe('victory');
      }, BSOD_DURATION_MS);

      return () => window.clearTimeout(timer);
    }

    if (phase === 'victory') {
      const timer = window.setTimeout(() => {
        countRef.current = 0;
        deckRef.current = createDeck();
        tauntIndexRef.current = 0;
        escapeTauntIndexRef.current = 0;
        lastEscapeTauntAtRef.current = 0;
        setClickCount(0);
        setComments([]);
        setPhaseSafe('playing');
      }, VICTORY_RESET_MS);

      return () => window.clearTimeout(timer);
    }

    return undefined;
  }, [phase, setPhaseSafe]);

  return { clickCount, chaosLevel, comments, phase, handleClick, addTaunt, addEscapeTaunt };
}
