export type ChaosPhase = 'playing' | 'bsod' | 'victory';

export const MAX_CHAOS_LEVEL = 15;
export const BSOD_DURATION_MS = 3000;
export const VICTORY_RESET_MS = 30000;

export const VICTORY_LABEL = 'Ладно, ты победил 🏆';
export const MAIN_BUTTON_LABEL = 'Не нажимать';

export const VICTORY_VIDEO_URL =
  'https://www.youtube.com/results?search_query=танцующий+дед+мороз+мем';

export const REPOSITORY_URL = 'https://github.com/Zakirov-Ruslan/snowpokalypse';

export const CHAOS_THRESHOLDS = {
  snow: 1,
  snowCap: 1,
  twinklingStars: 1,
  heavySnow: 2,
  snowdrift: 2,
  topFrost: 2,
  tilt: 3,
  tiltSway: 3,
  frost: 3,
  frostCrystal: 3,
  bgGlow: 3,
  confetti: 4,
  buttonJitter: 4,
  sparkleBurst: 4,
  cornerCracker: 4,
  escape: 5,
  escapePuff: 5,
  missLines: 5,
  santa: 6,
  giantFlakes: 6,
  glassPrints: 6,
  treeCursor: 7,
  distortedMusic: 7,
  cursorFootprints: 7,
  garlands: 8,
  glitchText: 8,
  ticker: 8,
  crtNoise: 8,
  cursorGarland: 8,
  stickers: 8,
  aggressiveEscape: 9,
  santaTrail: 9,
  fakeToasts: 9,
  cornerCrackers: 9,
  snowball: 9,
  fakeButtons: 9,
  buttonGhost: 9,
  dustTrail: 9,
  extraSantas: 10,
  chromatic: 10,
  fireworks: 10,
  groundObjects: 10,
  emojiStorm: 11,
  asciiArt: 11,
  sideTinsel: 11,
  ornamentRain: 12,
  edibleRain: 12,
  frostCrust: 12,
  glitchBlocks: 12,
  colorWash: 13,
  screenShake: 13,
  textStorm: 13,
  credits: 13,
  mirrorFragment: 13,
  capsText: 13,
  snowUp: 13,
  overload: 14,
  whiteFlash: 14,
  colorInvert: 14,
  bsod: 15,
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
  'Дед Мороз вызвал подкрепление',
  'Эмодзи-шторм',
  'Ёлочный дождь',
  'Цветная карусель',
  'Новогодний апокалипсис',
  'Новогодний BSOD',
];

export const CHAOS_ORNAMENT_COLORS = [
  '#ff3b3b',
  '#f4c430',
  '#35d05a',
  '#4da3ff',
  '#ff7b9c',
  '#c4b5fd',
  '#ff9f1c',
  '#ffffff',
];

export const CHAOS_TEXT_COLORS = [
  '#ff3b3b',
  '#35d05a',
  '#f4c430',
  '#4da3ff',
  '#ffffff',
  '#ff7b9c',
  '#ff9f1c',
  '#c4b5fd',
];

export const HOLIDAY_COLORS = ['#d62828', '#1b7f3b', '#f4c430', '#2f80ed', '#ffffff', '#ff7b9c'];

export const GARLAND_COLORS = ['#ff3b3b', '#35d05a', '#ffd93d', '#4da3ff'];

export const ESCAPE_COOLDOWN_MS = {
  normal: 900,
  aggressive: 1400,
} as const;
