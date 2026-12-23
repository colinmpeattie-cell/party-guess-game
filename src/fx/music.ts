// Background music: one looping track at a time, faded in and out.
// The files are WAV on purpose. MP3 and AAC add a short silence at the loop point.

import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { fxSettings } from './feedback.ts';

// `level` keeps the music under the sound effects.
const TRACKS = {
  home: { src: require('../../assets/music/home.wav'), level: 0.4 },
  game: { src: require('../../assets/music/game.wav'), level: 0.3 },
};
export type Track = keyof typeof TRACKS;

const STEP_MS = 50;
const FADE_MS = 500;
const players = new Map<Track, AudioPlayer>();
let track: Track | null = null;
let duck = 1;
let timer: ReturnType<typeof setInterval> | null = null;

/** Which track plays, and how loud: 1 is normal, lower makes room for a big moment. */
export function setMusic(next: Track | null, loudness = 1) {
  track = next;
  duck = loudness;
  refreshMusic();
}

/** Moves the players toward what should be heard now. Call it after the setting changes. */
export function refreshMusic() {
  const want = fxSettings.music ? track : null;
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
    const goal = fxSettings.music && name === track ? level * duck : 0;
    const by = (level * STEP_MS) / FADE_MS;
    const v = p.volume + Math.max(-by, Math.min(by, goal - p.volume));
    try {
      if (goal > 0 && !p.playing) p.play();
      if (v !== p.volume) p.volume = v;
      // Each visit starts the track from the top.
      if (goal === 0 && v === 0 && p.playing) {
        p.pause();
        p.seekTo(0).catch(() => {});
      }
    } catch {}
    if (Math.abs(goal - v) > 0.001) moving = true;
  }
  if (!moving && timer) {
    clearInterval(timer);
    timer = null;
  }
}
