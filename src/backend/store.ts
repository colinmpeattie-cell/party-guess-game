// The game this phone is in, plus the player's saved profile.

import { useEffect, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RoomState } from '../game/types.ts';
import type { GameBackend, Profile } from './types.ts';

let current: GameBackend | null = null;
const currentListeners = new Set<() => void>();

/** The driver's own picks, so their screen can show them before the reveal. */
export const myPicks = new Map<string, number>();

export function setGame(g: GameBackend | null) {
  if (current && current !== g) current.leave();
  current = g;
  myPicks.clear();
  currentListeners.forEach((l) => l());
}

export function getGame() {
  return current;
}

const noopSubscribe = () => () => {};

export function useGame(): { game: GameBackend | null; state: RoomState | null } {
  const game = useSyncExternalStore(
    (cb) => {
      currentListeners.add(cb);
      return () => currentListeners.delete(cb);
    },
    () => current,
  );
  const state = useSyncExternalStore(game ? game.subscribe : noopSubscribe, () => (game ? game.getState() : null));
  return { game, state };
}

/** Re-render every `everyMs` with the game clock. */
export function useNow(everyMs = 100): number {
  const game = current;
  const [t, setT] = useState(() => (game ? game.now() : Date.now()));
  useEffect(() => {
    const id = setInterval(() => setT(game ? game.now() : Date.now()), everyMs);
    return () => clearInterval(id);
  }, [game, everyMs]);
  return t;
}

const PROFILE_KEY = 'profile.v1';

export async function loadProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  return raw ? (JSON.parse(raw) as Profile) : null;
}

export async function saveProfile(p: Profile): Promise<void> {
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}
