// The game this phone is in, plus the player's saved profile.

import { useEffect, useState, useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RoomGameId } from '../games/list.ts';
import type { RoomState } from '../game/types.ts';
import { KID_NAMES } from '../game/kids.ts';
import { isKid } from './age.ts';
import { getOptionsOff, setOptionsOff } from '../game/content.ts';
import type { GameBackend, Profile } from './types.ts';

let current: GameBackend | null = null;
const currentListeners = new Set<() => void>();

/** The driver's own picks, so their screen can show them before the reveal. */
export const myPicks = new Map<string, number>();

export function setGame(g: GameBackend | null) {
  if (current && current !== g) current.leave();
  current = g;
  // An online room has already filled in the picks made before the phone came back.
  if (g?.kind !== 'online') myPicks.clear();
  currentListeners.forEach((l) => l());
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

/** The game clock right now: the server's time in an online room. */
export const gameNow = () => (current ? current.now() : Date.now());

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

let profile: Profile | null = null;

export async function loadProfile(): Promise<Profile | null> {
  const raw = await AsyncStorage.getItem(PROFILE_KEY);
  profile = raw ? (JSON.parse(raw) as Profile) : null;
  return knownProfile();
}

/** The profile as last read, for drawing a screen right away. The app reads it before its first screen. */
export function knownProfile(): Profile | null {
  const p = profile;
  // In safe kids mode a name someone typed is never used.
  return p && isKid() && !(KID_NAMES as readonly string[]).includes(p.name) ? null : p;
}

export async function saveProfile(p: Profile): Promise<void> {
  profile = p;
  await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(p));
}

// Recently used questions and the host's category choice, so new games feel fresh.
const RECENT_KEY = 'recentQuestions.v1';
const CATS_KEY = 'categories.v1';
const RECENT_MAX = 400;

export async function loadRecent(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(RECENT_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function rememberQuestions(ids: string[]): Promise<void> {
  const recent = await loadRecent();
  const next = [...ids, ...recent.filter((id) => !ids.includes(id))].slice(0, RECENT_MAX);
  await AsyncStorage.setItem(RECENT_KEY, JSON.stringify(next));
}

export async function loadCategories(): Promise<string[] | null> {
  const raw = await AsyncStorage.getItem(CATS_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function saveCategories(c: string[]): Promise<void> {
  await AsyncStorage.setItem(CATS_KEY, JSON.stringify(c));
}

const PLAYED_KEY = 'playedCategories.v1';

/** The categories this phone hosted last, newest first. */
export async function loadPlayed(): Promise<string[]> {
  const raw = await AsyncStorage.getItem(PLAYED_KEY);
  return raw ? JSON.parse(raw) : [];
}

export async function rememberPlayed(categories: readonly string[]): Promise<void> {
  const next = [...new Set([...categories, ...(await loadPlayed())])].slice(0, 6);
  await AsyncStorage.setItem(PLAYED_KEY, JSON.stringify(next));
}

// Options switched off in settings, as picture keys like "dogs/pug".
const OFF_KEY = 'optionsOff.v1';

/** Applies this phone's switched-off options to the game. Call once at start. */
export async function loadOptionsOff(): Promise<void> {
  const raw = await AsyncStorage.getItem(OFF_KEY);
  if (raw) setOptionsOff(JSON.parse(raw) as string[]);
}

export async function saveOptionsOff(keys: Iterable<string>): Promise<void> {
  setOptionsOff(keys);
  await AsyncStorage.setItem(OFF_KEY, JSON.stringify([...getOptionsOff()]));
}

const HOW_KEY = 'howSeen.v1';

const howKey = (game: RoomGameId) => (game === '4cast' ? HOW_KEY : `${HOW_KEY}.${game}`);

/** Whether this phone has been shown how to play a game. */
export async function howSeen(game: RoomGameId = '4cast'): Promise<boolean> {
  return (await AsyncStorage.getItem(howKey(game))) === '1';
}

export async function markHowSeen(game: RoomGameId = '4cast'): Promise<void> {
  await AsyncStorage.setItem(howKey(game), '1');
}
