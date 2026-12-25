// The player's age group. It decides whether the safe kids mode is on. The birth
// year stays on this phone, and what Apple says is not saved at all.

import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { under13, under18 } from '../game/kids.ts';

/** 'ask' until the player has given a birth year. Nothing may go online before the age group is known. */
export type Age = 'loading' | 'ask' | 'kid' | 'teen' | 'adult';

const KEY = 'birthYear.v1';
let age: Age = 'loading';
const listeners = new Set<() => void>();

function set(next: Age): void {
  age = next;
  listeners.forEach((l) => l());
}

/** The top of the age range Apple gives, or undefined. Asked only where a law requires it. */
async function appleUpperAge(): Promise<number | undefined> {
  // Expo Go doesn't have this module, and importing the package there crashes.
  if (Platform.OS !== 'ios' || !requireOptionalNativeModule('ExpoAgeRange')) return undefined;
  try {
    const range = await import('expo-age-range');
    if ((await range.isEligibleForAgeFeaturesAsync()) !== true) return undefined;
    const { upperBound } = await range.requestAgeRangeAsync({ threshold1: 13, threshold2: 18 });
    return upperBound ?? undefined;
  } catch (e) {
    // Not shared, or this iPhone can't tell. The birth year decides.
    console.warn('no age range', e);
    return undefined;
  }
}

async function decide(year: number): Promise<void> {
  if (under13(year)) return set('kid');
  // The younger of the two answers counts.
  const upper = (await appleUpperAge()) ?? Infinity;
  set(upper <= 13 ? 'kid' : upper <= 18 || under18(year) ? 'teen' : 'adult');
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

/** Safe kids mode: no photos, typing, codes, shop or voice. Anyone whose age isn't known yet counts as a kid. */
export const isKid = (): boolean => age !== 'teen' && age !== 'adult';

export const getAge = (): Age => age;

export function useAge(): Age {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => age,
  );
}
