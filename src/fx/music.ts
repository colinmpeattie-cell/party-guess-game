// Background music: one looping track at a time, faded in and out, and a tune per question that keeps to its timer.
// The files are WAV on purpose. MP3 and AAC add a short silence at the loop point.

import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import { fxSettings, soundPlayers } from './feedback.ts';
import { isBlocked, unlockOnTap } from './unlock.ts';

// The files are already as quiet as they should be, see scripts/moments.py.
const TRACKS = {
  home: require('../../assets/music/home.wav'),
};
export type Track = keyof typeof TRACKS;

/** One tune per timer length, in seconds. Each ends dead on zero, when the bomb goes off. */
const TIMED: Record<number, number> = {
  8: require('../../assets/music/q8.wav'),
  7: require('../../assets/music/q7.wav'),
  5: require('../../assets/music/q5.wav'),
};

let keepPlace = false;

const STEP_MS = 50;
const FADE_MS = 500;
const players = new Map<Track, AudioPlayer>();
/** Kept here, since an iPhone browser always says a player's volume is 1 and the fade would never end. */
const volumes = new Map<Track, number>();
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
      const p = createAudioPlayer(TRACKS[want]);
      p.loop = true;
      p.volume = 0;
      players.set(want, p);
      volumes.set(want, 0);
    } catch (e) {
      console.warn('music load failed', want, e);
    }
  }
  if (!timer) timer = setInterval(step, STEP_MS);
}

function step() {
  let moving = false;
  for (const [name, p] of players) {
    const goal = fxSettings.music && !held && name === track ? duck : 0;
    const by = STEP_MS / FADE_MS;
    const was = volumes.get(name) ?? 0;
    // The last step lands exactly on the goal, so silence is a real 0.
    const v = Math.abs(goal - was) < by * 1.5 ? goal : was + Math.sign(goal - was) * by;
    volumes.set(name, v);
    try {
      if (goal > 0 && !p.playing) p.play();
      if (v !== was) p.volume = v;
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

/** Lets a browser play sound from the first tap on, and starts the music it blocked before that. */
export function unlockSound() {
  unlockOnTap(
    () => {
      loadTimed();
      return [...soundPlayers(), ...players.values(), ...timed.values()];
    },
    () => {
      const p = fxSettings.music && !held && track ? players.get(track) : null;
      if (p && isBlocked(p)) p.play();
    },
  );
}

const timed = new Map<number, AudioPlayer>();
let running: AudioPlayer | null = null;

/** Gets the tunes ready before the first question, so each starts right with its timer. */
export function loadTimed() {
  for (const [seconds, src] of Object.entries(TIMED)) {
    if (timed.has(+seconds)) continue;
    try {
      timed.set(+seconds, createAudioPlayer(src));
    } catch (e) {
      console.warn('music load failed', seconds, e);
    }
  }
}

/** Plays the tune for a timer of `seconds`, starting `into` seconds in for a phone that joins late. */
export function startTimed(seconds: number, into: number) {
  stopTimed();
  if (!fxSettings.music || held) return;
  loadTimed();
  running = timed.get(seconds) ?? null;
  try {
    running?.seekTo(into > 0.15 ? into : 0).catch(() => {});
    running?.play();
  } catch {}
}

/** Cuts the tune off at once, such as when everyone has answered. */
export function stopTimed() {
  try {
    running?.pause();
  } catch {}
  running = null;
}
