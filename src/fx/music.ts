// Background music: one looping track at a time, faded in and out, and a tune per question that keeps to its timer.
// The files are WAV on purpose. MP3 and AAC add a short silence at the loop point.

import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { fxSettings } from './feedback.ts';

// `level` keeps the music under the sound effects.
const TRACKS = {
  home: { src: require('../../assets/music/home.wav'), level: 0.4 },
};
export type Track = keyof typeof TRACKS;

/** One tune per timer length, in seconds. Each ends dead on zero, when the bomb goes off. */
const TIMED: Record<number, number> = {
  8: require('../../assets/music/q8.wav'),
  7: require('../../assets/music/q7.wav'),
  5: require('../../assets/music/q5.wav'),
};
const TIMED_LEVEL = 0.35;

let keepPlace = false;

const STEP_MS = 50;
const FADE_MS = 500;
const players = new Map<Track, AudioPlayer>();
let track: Track | null = null;
let duck = 1;
let held = false;
let timer: ReturnType<typeof setInterval> | null = null;

/**
 * Which track plays, and how loud: 1 is normal, lower makes room for a big moment.
 * `resume` lets the track pick up where it stopped the next time, instead of from the top.
 */
export function setMusic(next: Track | null, loudness = 1, resume = false) {
  track = next;
  duck = loudness;
  keepPlace = resume;
  refreshMusic();
}

/** Silences the music while something else makes sound, such as an ad. */
export function holdMusic(on: boolean) {
  held = on;
  if (on) stopTimed();
  refreshMusic();
}

/** Moves the players toward what should be heard now. Call it after the setting changes. */
export function refreshMusic() {
  const want = fxSettings.music && !held ? track : null;
  if (want && !players.has(want)) {
    try {
      const p = createAudioPlayer(TRACKS[want].src);
      p.loop = true;
      p.volume = 0;
      players.set(want, p);
    } catch (e) {
      console.warn('music load failed', want, e);
    }
  }
  if (!timer) timer = setInterval(step, STEP_MS);
}

function step() {
  let moving = false;
  for (const [name, p] of players) {
    const { level } = TRACKS[name];
    const goal = fxSettings.music && !held && name === track ? level * duck : 0;
    const by = (level * STEP_MS) / FADE_MS;
    const v = p.volume + Math.max(-by, Math.min(by, goal - p.volume));
    try {
      if (goal > 0 && !p.playing) p.play();
      if (v !== p.volume) p.volume = v;
      if (goal === 0 && v === 0 && p.playing) {
        p.pause();
        if (!keepPlace) p.seekTo(0).catch(() => {});
      }
    } catch {}
    if (Math.abs(goal - v) > 0.001) moving = true;
  }
  if (!moving && timer) {
    clearInterval(timer);
    timer = null;
  }
}

let timed: AudioPlayer | null = null;

/** Plays the tune for a timer of `seconds`, starting `into` seconds in for a phone that joins late. */
export function startTimed(seconds: number, into: number) {
  stopTimed();
  const src = TIMED[seconds];
  if (!src || !fxSettings.music || held) return;
  try {
    timed = createAudioPlayer(src);
    timed.volume = TIMED_LEVEL;
    if (into > 0.15) timed.seekTo(into).catch(() => {});
    timed.play();
  } catch (e) {
    console.warn('music load failed', seconds, e);
  }
}

/** Cuts the tune off at once, such as when everyone has answered. */
export function stopTimed() {
  try {
    timed?.remove();
  } catch {}
  timed = null;
}
