// Own packs: a player's mix of our own pictures. Free for everyone. Only the
// name and picture keys are kept, on this phone. Other players need no
// download, because the question ids carry the picture keys.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { OWN_PACK_MIN, cleanAsks, optionArt, ownPackDeck, registerDecks, unregisterDeck } from '../game/content.ts';

const KEY = 'ownPacks.v1';

export interface OwnPack {
  id: string;
  name: string;
  /** Picture keys like "dogs/pug". */
  items: string[];
  /** Questions the player wrote for it (paid). */
  asks?: string[];
}

export async function listOwnPacks(): Promise<OwnPack[]> {
  try {
    const all = JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]') as OwnPack[];
    // Drop pictures a later version of the app no longer has.
    return all.map((p) => ({ ...p, items: p.items.filter((k) => optionArt(k)) }));
  } catch {
    return [];
  }
}

const register = (packs: OwnPack[]) =>
  registerDecks(packs.filter((p) => p.items.length >= OWN_PACK_MIN).map((p) => ownPackDeck(p.id, p.name, p.items, p.asks)));

/** Loads this phone's own packs into the game. Call once at start. */
export async function loadOwnPacks(): Promise<void> {
  register(await listOwnPacks());
}

/** Saves a new pack, or changes the one with this id. */
export async function saveOwnPack(name: string, items: string[], asks: string[], id?: string): Promise<OwnPack> {
  const pack: OwnPack = { id: id ?? `m-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: name.trim().slice(0, 28), items, asks: cleanAsks(asks) };
  const all = await listOwnPacks();
  const next = all.some((p) => p.id === pack.id) ? all.map((p) => (p.id === pack.id ? pack : p)) : [...all, pack];
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  register([pack]);
  return pack;
}

export async function deleteOwnPack(id: string): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify((await listOwnPacks()).filter((p) => p.id !== id)));
  unregisterDeck(id);
}
