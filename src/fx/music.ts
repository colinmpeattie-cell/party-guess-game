// Background music: one looping track at a time, faded in and out, and a tune per question that keeps to its timer.
// The files are WAV on purpose. MP3 and AAC add a short silence at the loop point.

import { fxSettings, onBigSound } from './feedback.ts';
import { makePlayer, type Player } from './player.ts';

// The files are already as quiet as they should be, see scripts/moments.py.
const TRACKS = {
  home: require('../../assets/music/home.wav'),
  /** Calmer, for writing an answer or any timer without a tune of its own. */
  think: require('../../assets/music/think.wav'),
};
export type Track = keyof typeof TRACKS;

/** One tune per timer length, in seconds. Each ends dead on zero, when the bomb goes off. */
const TIMED: Record<number, number> = {
  15: require('../../assets/music/q15.wav'),
  10: require('../../assets/music/q10.wav'),
  8: require('../../assets/music/q8.wav'),
  7: require('../../assets/music/q7.wav'),
  5: require('../../assets/music/q5.wav'),
};

let keepPlace = false;

const STEP_MS = 50;
const FADE_OUT_MS = 500;
/** Music comes in slower than it goes, so it never jumps out. */
const FADE_IN_MS = 1000;
/** What is left of the music under a big sound. */
const DIP = 0.4;
const players = new Map<Track, Player>();
const volumes = new Map<Track, number>();
let track: Track | null = null;
let duck = 1;
let held = false;
let dip: ReturnType<typeof setTimeout> | null = null;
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

// The music steps back under a big sound, and returns as it rings out.
onBigSound((ms) => {
  if (dip) clearTimeout(dip);
  dip = setTimeout(() => {
    dip = null;
    refreshMusic();
  }, ms);
  refreshMusic();
});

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
      const p = makePlayer(TRACKS[want]);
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
    const goal = fxSettings.music && !held && name === track ? duck * (dip ? DIP : 1) : 0;
    const was = volumes.get(name) ?? 0;
    const by = STEP_MS / (goal > was ? FADE_IN_MS : FADE_OUT_MS);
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

const timed = new Map<number, Player>();
let running: Player | null = null;
let fading: ReturnType<typeof setInterval> | null = null;

/** Gets the tunes ready before the first question, so each starts right with its timer. */
export function loadTimed(only = [8, 7, 5]) {
  for (const seconds of only) {
    const src = TIMED[seconds];
    if (!src) continue;
    if (timed.has(seconds)) continue;
    try {
      timed.set(seconds, makePlayer(src));
    } catch (e) {
      console.warn('music load failed', seconds, e);
    }
  }
}

/** Plays the tune for a timer of `seconds`, starting `into` seconds in for a phone that joins late. */
export function startTimed(seconds: number, into: number) {
  stopTimed();
  if (!fxSettings.music || held) return;
  loadTimed([seconds]);
  const p = timed.get(seconds) ?? null;
  // Its last fade may still be going.
  if (fading) clearInterval(fading);
  fading = null;
  for (const other of timed.values()) if (other !== p && other.playing) other.pause();
  running = p;
  try {
    if (p) p.volume = 1;
    running?.seekTo(into > 0.15 ? into : 0).catch(() => {});
    running?.play();
  } catch {}
}

/** Lets the tune go when everyone has answered: a quick fade, so it is out of the way of the answer. */
export function stopTimed() {
  const p = running;
  running = null;
  if (!p) return;
  let v = 1;
  const end = () => {
    if (fading) clearInterval(fading);
    fading = null;
  };
  end();
  fading = setInterval(() => {
    v -= 0.2;
    try {
      if (v > 0.01) p.volume = v;
      else p.pause();
    } catch {}
    if (v <= 0.01) end();
  }, 40);
}
