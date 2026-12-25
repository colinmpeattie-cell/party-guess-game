// Finished games count toward one free pack. Kept on this phone.

import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isKid } from './age.ts';
import { setGift } from './purchases.ts';

/** Steps to a free pack. New players start with some of them done. */
export const STEPS = 10;
export const HEAD_START = 2;

interface Rewards {
  games: number;
  /** The last game counted, so coming back to its results doesn't count it twice. */
  last: string;
  pack?: string;
}

const KEY = 'rewards.v1';
let now: Rewards = { games: 0, last: '' };
const listeners = new Set<() => void>();
let loaded: Promise<void> | null = null;

const set = (next: Rewards) => {
  now = next;
  setGift(next.pack);
  listeners.forEach((f) => f());
};

export function loadRewards(): Promise<void> {
  loaded ??= AsyncStorage.getItem(KEY).then((raw) => {
    if (raw) set(JSON.parse(raw) as Rewards);
  });
  return loaded;
}

/** Counts a finished game once. Safe kids mode has no rewards. */
export async function countGame(id: string): Promise<void> {
  await loadRewards();
  if (isKid() || now.last === id) return;
  set({ ...now, games: now.games + 1, last: id });
  await AsyncStorage.setItem(KEY, JSON.stringify(now));
}

export const stepsDone = (games: number) => Math.min(STEPS, HEAD_START + games);

export async function claimPack(pack: string): Promise<void> {
  if (now.pack || stepsDone(now.games) < STEPS) return;
  set({ ...now, pack });
  await AsyncStorage.setItem(KEY, JSON.stringify(now));
}

export function useRewards(): Rewards {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => now,
  );
}
