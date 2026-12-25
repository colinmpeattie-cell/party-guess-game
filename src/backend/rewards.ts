// Finished games count toward one free pack. Kept on this phone.

import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isKid } from './age.ts';
import { setGift } from './purchases.ts';

/** Steps to a free pack. New players start with some of them done. */
export const STEPS = 10;
export const HEAD_START = 2;

interface Rewards {
  /** Finished games. One with somebody new counts twice. */
  games: number;
  /** The last game counted, so coming back to its results doesn't count it twice. */
  last: string;
  pack?: string;
  /** Names played with before. */
  met?: string[];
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

/** Counts a finished game once, and says whether this was the first time. Safe kids mode has no rewards. */
export async function countGame(id: string, others: readonly string[]): Promise<boolean> {
  await loadRewards();
  if (isKid() || now.last === id) return false;
  const names = others.map((n) => n.trim().toLowerCase());
  const met = now.met ?? [];
  const fresh = names.some((n) => !met.includes(n));
  set({ ...now, games: now.games + (fresh ? 2 : 1), last: id, met: [...new Set([...names, ...met])].slice(0, 200) });
  await AsyncStorage.setItem(KEY, JSON.stringify(now));
  return true;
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
