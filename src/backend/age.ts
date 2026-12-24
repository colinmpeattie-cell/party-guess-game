// The player's age group. It decides whether the safe kids mode is on. The birth
// year stays on this phone, and what Apple says is not saved at all.

import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { under13 } from '../game/kids.ts';

/** 'ask' until the player has given a birth year. Nothing may go online before 'kid' or 'ok'. */
export type Age = 'loading' | 'ask' | 'kid' | 'ok';

const KEY = 'birthYear.v1';
let age: Age = 'loading';
const listeners = new Set<() => void>();

function set(next: Age): void {
  age = next;
  listeners.forEach((l) => l());
}

/** Whether Apple says this player is under 13. Asked only where a law requires it. */
async function appleSaysUnder13(): Promise<boolean> {
  if (Platform.OS !== 'ios') return false;
  try {
    const range = await import('expo-age-range');
    if ((await range.isEligibleForAgeFeaturesAsync()) !== true) return false;
    const { lowerBound, upperBound } = await range.requestAgeRangeAsync({ threshold1: 13, threshold2: 18 });
    return (lowerBound ?? 0) < 13 && upperBound !== null && upperBound <= 13;
  } catch (e) {
    // Not shared, or this iPhone can't tell. The birth year decides.
    console.warn('no age range', e);
    return false;
  }
}

async function decide(year: number): Promise<void> {
  set(under13(year) || (await appleSaysUnder13()) ? 'kid' : 'ok');
}

/** Reads the saved birth year. Call once at start. */
export async function loadAge(): Promise<void> {
  const year = Number(await AsyncStorage.getItem(KEY).catch(() => null));
  if (year) await decide(year);
  else set('ask');
}

export async function saveBirthYear(year: number): Promise<void> {
  await AsyncStorage.setItem(KEY, String(year));
  await decide(year);
}

/** Safe kids mode: no photos, typing, codes, shop or voice. Anything but a clear 'ok' counts as a kid. */
export const isKid = (): boolean => age !== 'ok';

export function useAge(): Age {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => age,
  );
}
