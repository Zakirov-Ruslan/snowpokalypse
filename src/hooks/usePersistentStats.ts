import { useCallback, useState } from 'react';

const STORAGE_KEY = 'snowpocalypse:stats';

export interface PersistentStats {
  wins: number;
  bestClicks: number;
}

const DEFAULT_STATS: PersistentStats = { wins: 0, bestClicks: 0 };

function readStats(): PersistentStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;

    const parsed = JSON.parse(raw) as Partial<PersistentStats>;
    return {
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      bestClicks: typeof parsed.bestClicks === 'number' ? parsed.bestClicks : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

function writeStats(stats: PersistentStats) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Storage can be unavailable (private mode, blocked cookies) — the game still works.
  }
}

export function usePersistentStats() {
  const [stats, setStats] = useState<PersistentStats>(readStats);

  const recordWin = useCallback((clicks: number) => {
    setStats((previous) => {
      const next: PersistentStats = {
        wins: previous.wins + 1,
        bestClicks: Math.max(previous.bestClicks, clicks),
      };
      writeStats(next);
      return next;
    });
  }, []);

  return { stats, recordWin };
}
