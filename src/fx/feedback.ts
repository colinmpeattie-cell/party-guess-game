// Sounds and haptics for each moment in the design doc's feedback table.
// Sound follows the iPhone's silent switch; haptics still buzz, which suits a loud room.

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SOURCES = {
  ding: require('../../assets/sounds/ding.wav'),
  buzz: require('../../assets/sounds/buzz.wav'),
  boom: require('../../assets/sounds/boom.wav'),
  cheer: require('../../assets/sounds/cheer.wav'),
  scratch: require('../../assets/sounds/scratch.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  whoosh: require('../../assets/sounds/whoosh.wav'),
  tap: require('../../assets/sounds/tap.wav'),
  pop: require('../../assets/sounds/pop.wav'),
  deal: require('../../assets/sounds/deal.wav'),
  count: require('../../assets/sounds/count.wav'),
  win: require('../../assets/sounds/win.wav'),
};
export type Sound = keyof typeof SOURCES;

const players = new Map<Sound, AudioPlayer>();

// Player settings: sound and haptics can each be turned off.
export const fxSettings = { sound: true, haptics: true };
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
  loadFxSettings().catch(() => {});
  setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(() => {});
  for (const [name, src] of Object.entries(SOURCES)) {
    try {
      players.set(name as Sound, createAudioPlayer(src));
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

export type Moment = 'correct' | 'wrong' | 'allRight' | 'noneRight' | 'tick' | 'reveal' | 'blast' | 'tap' | 'pop' | 'deal' | 'count' | 'win';

export function feel(m: Moment) {
  switch (m) {
    case 'correct':
      play('ding');
      pattern([S.Light]);
      break;
    case 'wrong':
      play('buzz');
      pattern([S.Heavy, 120, S.Heavy]);
      break;
    case 'allRight':
      play('cheer');
      pattern([S.Light, 90, S.Medium, 90, S.Heavy]);
      break;
    case 'noneRight':
      play('scratch');
      pattern([S.Heavy, 60, S.Heavy, 60, S.Heavy, 60, S.Heavy]);
      break;
    case 'tick':
      play('tick');
      pattern([S.Light]);
      break;
    case 'reveal':
      play('whoosh');
      break;
    case 'blast':
      play('boom');
      pattern([S.Heavy, 70, S.Heavy, 70, S.Medium]);
      break;
    case 'tap':
    case 'pop':
      play(m);
      pattern([S.Light]);
      break;
    case 'deal':
    case 'count':
      play(m);
      break;
    case 'win':
      play('win');
      pattern([S.Heavy, 140, S.Light, 90, S.Medium, 90, S.Heavy]);
      break;
  }
}
