import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAOS_THRESHOLDS } from '../data/chaosConfig';

const MASTER_VOLUME = 0.32;
const MELODY_BPM = 132;
const DISTORTED_BPM = 208;

// A short, looped "Jingle Bells" motif: [note, beats].
const MELODY: ReadonlyArray<readonly [string | null, number]> = [
  ['E4', 1],
  ['E4', 1],
  ['E4', 2],
  ['E4', 1],
  ['E4', 1],
  ['E4', 2],
  ['E4', 1],
  ['G4', 1],
  ['C4', 1.5],
  ['D4', 0.5],
  ['E4', 4],
  ['F4', 1],
  ['F4', 1],
  ['F4', 1.5],
  ['F4', 0.5],
  ['F4', 1],
  ['E4', 1],
  ['E4', 1],
  ['E4', 0.5],
  ['E4', 0.5],
  ['E4', 4],
  ['E4', 1],
  ['G4', 1],
  ['C4', 1.5],
  ['D4', 0.5],
  ['E4', 4],
  [null, 1],
];

const SEMITONES: Record<string, number> = {
  C: 0,
  'C#': 1,
  D: 2,
  'D#': 3,
  E: 4,
  F: 5,
  'F#': 6,
  G: 7,
  'G#': 8,
  A: 9,
  'A#': 10,
  B: 11,
};

function noteToFrequency(note: string): number {
  const match = /^([A-G]#?)(\d)$/.exec(note);
  if (!match) return 440;

  const semitone = SEMITONES[match[1]] + (Number(match[2]) - 4) * 12;
  return 440 * 2 ** ((semitone - 9) / 12);
}

type AudioContextCtor = typeof AudioContext;

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof window === 'undefined') return null;

  const candidate =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: AudioContextCtor }).webkitAudioContext;

  return candidate ?? null;
}

export function useJingle(chaosLevel: number) {
  const [muted, setMuted] = useState(false);

  const contextRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const melodyTimerRef = useRef<number | null>(null);
  const melodyIndexRef = useRef(0);
  const levelRef = useRef(chaosLevel);
  const mutedRef = useRef(muted);

  useEffect(() => {
    levelRef.current = chaosLevel;
  }, [chaosLevel]);

  useEffect(() => {
    mutedRef.current = muted;
    const context = contextRef.current;
    const master = masterRef.current;

    if (context && master) {
      master.gain.setTargetAtTime(muted ? 0 : MASTER_VOLUME, context.currentTime, 0.04);
    }
  }, [muted]);

  const ensureContext = useCallback(() => {
    if (!contextRef.current) {
      const Ctor = getAudioContextCtor();
      if (!Ctor) return null;

      const context = new Ctor();
      const master = context.createGain();
      master.gain.value = mutedRef.current ? 0 : MASTER_VOLUME;
      master.connect(context.destination);

      contextRef.current = context;
      masterRef.current = master;
    }

    if (contextRef.current.state === 'suspended') {
      void contextRef.current.resume();
    }

    return contextRef.current;
  }, []);

  const playNote = useCallback(
    (
      frequency: number,
      durationSeconds: number,
      volume: number,
      wave: OscillatorType = 'triangle',
      detune = 0,
    ) => {
      const context = contextRef.current;
      const master = masterRef.current;
      if (!context || !master) return;

      const now = context.currentTime;
      const oscillator = context.createOscillator();
      const gain = context.createGain();

      oscillator.type = wave;
      oscillator.frequency.setValueAtTime(frequency, now);
      oscillator.detune.setValueAtTime(detune, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds);

      oscillator.connect(gain);
      gain.connect(master);

      oscillator.start(now);
      oscillator.stop(now + durationSeconds + 0.04);
    },
    [],
  );

  const scheduleNextNote = useCallback(
    function tick() {
      const context = contextRef.current;
      if (!context) return;

      const distorted = levelRef.current >= CHAOS_THRESHOLDS.distortedMusic;
      const bpm = distorted ? DISTORTED_BPM : MELODY_BPM;
      const beatSeconds = 60 / bpm;
      const [note, beats] = MELODY[melodyIndexRef.current % MELODY.length];
      melodyIndexRef.current += 1;

      if (note) {
        const duration = Math.min(beatSeconds * beats * 0.86, 1.2);
        playNote(
          noteToFrequency(note),
          duration,
          0.14,
          distorted ? 'sawtooth' : 'triangle',
          distorted ? 32 : 0,
        );
      }

      melodyTimerRef.current = window.setTimeout(tick, beatSeconds * beats * 1000);
    },
    [playNote],
  );

  const startAudio = useCallback(() => {
    if (!ensureContext()) return;
    if (melodyTimerRef.current === null) {
      scheduleNextNote();
    }
  }, [ensureContext, scheduleNextNote]);

  const toggleMuted = useCallback(() => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (!next) {
      startAudio();
    }
  }, [startAudio]);

  const playClick = useCallback(() => {
    if (!ensureContext()) return;
    playNote(660, 0.08, 0.16, 'triangle');
    playNote(990, 0.06, 0.07, 'sine');
  }, [ensureContext, playNote]);

  const playBsod = useCallback(() => {
    if (!ensureContext()) return;
    playNote(120, 0.65, 0.26, 'sawtooth');
    playNote(127, 0.65, 0.16, 'square', 14);
    window.setTimeout(() => playNote(90, 0.5, 0.2, 'sawtooth', -10), 260);
  }, [ensureContext, playNote]);

  const playVictory = useCallback(() => {
    if (!ensureContext()) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
      window.setTimeout(() => playNote(frequency, 0.28, 0.18, 'triangle'), index * 115);
    });
  }, [ensureContext, playNote]);

  useEffect(
    () => () => {
      if (melodyTimerRef.current !== null) {
        window.clearTimeout(melodyTimerRef.current);
      }
      if (contextRef.current) {
        void contextRef.current.close();
      }
    },
    [],
  );

  return { muted, toggleMuted, startAudio, playClick, playBsod, playVictory };
}
