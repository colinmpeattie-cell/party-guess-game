// Sounds and haptics for each moment in the design doc's feedback table.
// Sound follows the iPhone's silent switch; haptics still buzz, which suits a loud room.

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const SOURCES = {
  ding: require('../../assets/sounds/ding.wav'),
  buzz: require('../../assets/sounds/buzz.wav'),
  thud: require('../../assets/sounds/thud.wav'),
  cheer: require('../../assets/sounds/cheer.wav'),
  scratch: require('../../assets/sounds/scratch.wav'),
  tick: require('../../assets/sounds/tick.wav'),
  whoosh: require('../../assets/sounds/whoosh.wav'),
};
export type Sound = keyof typeof SOURCES;

const players = new Map<Sound, AudioPlayer>();

export function initFeedback() {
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
  if (!p) return;
  try {
    p.seekTo(0).catch(() => {});
    p.play();
  } catch {}
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const canBuzz = Platform.OS === 'ios' || Platform.OS === 'android';
const { ImpactFeedbackStyle: S } = Haptics;

async function pattern(steps: (Haptics.ImpactFeedbackStyle | number)[]) {
  if (!canBuzz) return;
  for (const s of steps) {
    if (typeof s === 'number') await wait(s);
    else await Haptics.impactAsync(s).catch(() => {});
  }
}

export type Moment = 'correct' | 'wrong' | 'missed' | 'allRight' | 'noneRight' | 'tick' | 'reveal';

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
    case 'missed':
      play('thud');
      pattern([S.Heavy]);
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
  }
}
