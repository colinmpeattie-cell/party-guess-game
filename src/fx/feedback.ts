// Sounds and haptics for each moment in the design doc's feedback table.
// How loud each sound is lives in its file (scripts/moments.py).
// Sound follows the iPhone's silent switch; haptics still buzz, which suits a loud room.

import { setAudioModeAsync } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { makePlayer, type Player } from './player.ts';

const SOURCES = {
  right: require('../../assets/sounds/right.wav'),
  wrong: require('../../assets/sounds/wrong.wav'),
  boom: require('../../assets/sounds/boom.wav'),
  reveal: require('../../assets/sounds/reveal.wav'),
  move: require('../../assets/sounds/move.wav'),
  land: require('../../assets/sounds/land.wav'),
  points: require('../../assets/sounds/points.wav'),
  leader: require('../../assets/sounds/leader.wav'),
  climb: require('../../assets/sounds/climb.wav'),
  crash: require('../../assets/sounds/crash.wav'),
  count3: require('../../assets/sounds/count3.wav'),
  count2: require('../../assets/sounds/count2.wav'),
  count1: require('../../assets/sounds/count1.wav'),
  tap: require('../../assets/sounds/tap.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  fuse: require('../../assets/sounds/fuse.wav'),
  ending: require('../../assets/sounds/ending.wav'),
  round1: require('../../assets/sounds/round1.wav'),
  round2: require('../../assets/sounds/round2.wav'),
  round3: require('../../assets/sounds/round3.wav'),
  lock: require('../../assets/sounds/lock.wav'),
  ready: require('../../assets/sounds/ready.wav'),
  answered: require('../../assets/sounds/answered.wav'),
  some: require('../../assets/sounds/some.wav'),
  streak: require('../../assets/sounds/streak.wav'),
  award1: require('../../assets/sounds/award1.wav'),
  award2: require('../../assets/sounds/award2.wav'),
  award3: require('../../assets/sounds/award3.wav'),
  unlock: require('../../assets/sounds/unlock.wav'),
  on: require('../../assets/sounds/on.wav'),
  off: require('../../assets/sounds/off.wav'),
  left: require('../../assets/sounds/left.wav'),
  nope: require('../../assets/sounds/nope.wav'),
};
export type Sound = keyof typeof SOURCES;

const players = new Map<Sound, Player>();

// Player settings: effects, music and haptics can each be turned off.
export const fxSettings = { sound: true, music: true, haptics: true };
const FX_KEY = 'fxSettings.v1';

export async function loadFxSettings() {
  const raw = await AsyncStorage.getItem(FX_KEY);
  if (raw) Object.assign(fxSettings, JSON.parse(raw));
  return { ...fxSettings };
}

export async function saveFxSettings(next: Partial<typeof fxSettings>) {
  Object.assign(fxSettings, next);
  await AsyncStorage.setItem(FX_KEY, JSON.stringify(fxSettings));
}

export function initFeedback() {
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  for (const [name, src] of Object.entries(SOURCES)) {
    try {
      players.set(name as Sound, makePlayer(src));
    } catch (e) {
      console.warn('sound load failed', name, e);
    }
  }
}

export function play(name: Sound) {
  const p = players.get(name);
  if (!p || !fxSettings.sound) return;
  try {
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}

/** The fuse crackles, softly, for as long as it burns. */
export function burn(on: boolean) {
  const p = players.get('fuse');
  if (!p) return;
  try {
    if (!on || !fxSettings.sound) return p.pause();
    p.loop = true;
    if (!p.playing) p.play();
  } catch {}
}

/** The music of the final results, which the screen follows. False stops it. */
export function playEnding(on: boolean) {
  if (on) return play('ending');
  try {
    players.get('ending')?.pause();
  } catch {}
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const canBuzz = Platform.OS === 'ios' || Platform.OS === 'android';
const { ImpactFeedbackStyle: S } = Haptics;

async function pattern(steps: (Haptics.ImpactFeedbackStyle | number)[]) {
  if (!canBuzz || !fxSettings.haptics) return;
  for (const s of steps) {
    if (typeof s === 'number') await wait(s);
    else await Haptics.impactAsync(s).catch(() => {});
  }
}

export type Moment =
  | 'round1' | 'round2' | 'round3' | 'lock' | 'ready' | 'answered' | 'some' | 'streak' | 'award1' | 'award2' | 'award3' | 'unlock' | 'on' | 'off' | 'left' | 'nope'
  | 'correct' | 'wrong' | 'allRight' | 'noneRight' | 'count3' | 'count2' | 'count1' | 'reveal' | 'move' | 'blast' | 'tap' | 'pop' | 'land' | 'points' | 'win' | 'leader' | 'climb' | 'crash';

/** How far into crash.wav the hit is. */
export const CRASH_MS = 300;

/** Sounds that need room, and for how long the music steps back for them. */
const BIG: Partial<Record<Moment, number>> = { round1: 1000, round2: 1200, round3: 1400, ready: 700, unlock: 1300, leader: 1100, crash: 800, streak: 700 };
let onBig = (_ms: number) => {};
export const onBigSound = (f: (ms: number) => void) => {
  onBig = f;
};

export function feel(m: Moment) {
  if (BIG[m] && fxSettings.sound) onBig(BIG[m]);
  switch (m) {
    case 'correct':
      play('right');
      pattern([S.Light]);
      break;
    case 'wrong':
      play('wrong');
      pattern([S.Heavy, 120, S.Heavy]);
      break;
    case 'allRight':
      play('right');
      pattern([S.Light, 90, S.Medium, 90, S.Heavy]);
      break;
    case 'noneRight':
      play('wrong');
      pattern([S.Heavy, 60, S.Heavy, 60, S.Heavy, 60, S.Heavy]);
      break;
    case 'count3':
    case 'count2':
      play(m);
      pattern([S.Light]);
      break;
    case 'count1':
      play(m);
      pattern([S.Heavy]);
      break;
    case 'blast':
      play('boom');
      pattern([S.Heavy, 70, S.Heavy, 70, S.Medium]);
      break;
    case 'round1':
    case 'round2':
    case 'round3':
    case 'unlock':
      play(m);
      pattern([150, S.Medium, 170, S.Heavy]);
      break;
    case 'lock':
    case 'ready':
      play(m);
      pattern([S.Medium]);
      break;
    case 'nope':
      play(m);
      pattern([S.Medium, 110, S.Medium]);
      break;
    case 'tap':
    case 'pop':
    case 'on':
    case 'off':
    case 'some':
    case 'award1':
    case 'award2':
    case 'award3':
      play(m);
      pattern([S.Light]);
      break;
    case 'answered':
    case 'left':
    case 'streak':
    case 'reveal':
    case 'move':
    case 'land':
    case 'climb':
    case 'points':
      play(m);
      break;
    case 'leader':
      play(m);
      pattern([S.Light, 180, S.Light, 180, S.Heavy]);
      break;
    case 'crash':
      play(m);
      // The hit comes after the whistle down.
      pattern([CRASH_MS, S.Heavy, 60, S.Heavy, 80, S.Medium]);
      break;
    case 'win':
      // The fanfare is already in ending.wav.
      pattern([S.Heavy, 140, S.Light, 90, S.Medium, 90, S.Heavy]);
      break;
  }
}
