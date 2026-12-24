export type ChaosPhase = 'playing' | 'bsod' | 'victory';

export const MAX_CHAOS_LEVEL = 10;
export const BSOD_DURATION_MS = 3000;
export const VICTORY_RESET_MS = 5000;

export const VICTORY_LABEL = 'Ладно, ты победил 🏆';
export const MAIN_BUTTON_LABEL = 'НЕ НАЖИМАТЬ — СЛОМАЕТСЯ СНЕГ';

export const VICTORY_VIDEO_URL =
  'https://www.youtube.com/results?search_query=танцующий+дед+мороз+мем';

export const CHAOS_THRESHOLDS = {
  snow: 1,
  heavySnow: 2,
  tilt: 3,
  confetti: 4,
  buttonJitter: 4,
  escape: 5,
  santa: 6,
  treeCursor: 7,
  distortedMusic: 7,
  garlands: 8,
  glitchText: 8,
  aggressiveEscape: 9,
  santaTrail: 9,
  bsod: 10,
} as const;

export const CHAOS_LEVEL_TITLES: readonly string[] = [
  'Подозрительная тишина',
  'Первый снег',
  'Снегопад',
  'Мир немного наклонился',
  'Конфетти!',
  'Кнопка нервничает',
  'Дед Мороз на подходе',
  'Ёлочный курсор',
  'Гирлянды и глитчи',
  'Полный хаос',
  'Новогодний BSOD',
];

export const HOLIDAY_COLORS = ['#d62828', '#1b7f3b', '#f4c430', '#2f80ed', '#ffffff', '#ff7b9c'];

export const GARLAND_COLORS = ['#ff3b3b', '#35d05a', '#ffd93d', '#4da3ff'];

export const ESCAPE_COOLDOWN_MS = {
  normal: 900,
  aggressive: 1400,
} as const;
