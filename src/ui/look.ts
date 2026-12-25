// Remembers the color combo the player picked in Settings.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { LOOK_IDS, applyLook, getLook, subscribeLook, type Look } from './theme.ts';

const KEY = 'look.v1';

export function setLook(l: Look): void {
  applyLook(l);
  AsyncStorage.setItem(KEY, l);
}

export async function loadLook(): Promise<void> {
  const saved = (await AsyncStorage.getItem(KEY)) as Look | null;
  if (saved && LOOK_IDS.includes(saved)) applyLook(saved);
}

export const useLook = (): Look => useSyncExternalStore(subscribeLook, getLook);
