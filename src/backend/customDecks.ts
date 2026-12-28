// Custom photo decks (4cast+). A deck is a name plus 4 to 24 photos with
// labels. Photos keep their shape and are shrunk to JPEGs up to 768px. When online play is set up, the
// deck is uploaded to the public "decks" Storage bucket so every phone in a
// room can show it; otherwise it stays on this phone until it is saved again online.
// Each save makes a new deck id, so a room never sees half-edited decks.
// The server gives this phone a key for each uploaded deck (supabase/photo_decks.sql).
// Deleting the deck uses that key to remove its photos from the server too.

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { Directory, File, Paths } from 'expo-file-system';
import { CUSTOM_PROMPTS, cleanAsks, coverDeck, hasDeck, isHidden, registerDecks, setHidden, setMaker, unregisterDeck, type Hidden } from '../game/content.ts';
import type { Deck, Item } from '../game/decks.ts';
import { toPixels, type Box } from '../ui/crop.ts';
import { installId, makerId } from './ids.ts';
import { onlineConfigured, publicFileUrl, supabase } from './online.ts';

export const MIN_PHOTOS = 4;
export const MAX_PHOTOS = 24;
const MAX_SIDE = 768;
const KEY = 'customDecks.v1';
const BUCKET = 'decks';

/** What we keep on the phone. `src` is a URL, a data URI, or "local:<path>" under the app's documents. */
export interface SavedDeck {
  id: string;
  name: string;
  items: { id: string; label: string; src: string }[];
  shared: boolean;
  /** Proves this phone made the deck. Never leaves the phone except to delete the deck. */
  key?: string;
  /** Questions the player wrote. Not uploaded: a game's question ids carry them. */
  asks?: string[];
}

/** Another player's deck, as uploaded. */
type TheirDeck = Pick<SavedDeck, 'id' | 'name' | 'items' | 'asks'> & { by?: string };

export interface DraftPhoto {
  label: string;
  /** A picked photo (file or data URI) or an already saved src. */
  uri: string;
  /** While editing, a cropped photo remembers the full one, so it can be cropped again. */
  full?: string;
  box?: Box;
}

function resolve(src: string): string {
  if (!src.startsWith('local:')) return src;
  return new File(Paths.document, 'decks', ...src.slice(6).split('/')).uri;
}

function toDeck(d: TheirDeck): Deck {
  const items: Item[] = d.items.map((i) => [i.id, i.label, resolve(i.src)] as const);
  return { id: d.id, name: d.name, look: 'photo', items, prompts: CUSTOM_PROMPTS, asks: d.asks };
}

async function readAll(): Promise<SavedDeck[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]') as SavedDeck[];
  } catch {
    return [];
  }
}

async function writeAll(decks: SavedDeck[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(decks));
}

/** Loads this phone's decks into the game. Call once at start. */
export async function loadCustomDecks(): Promise<SavedDeck[]> {
  const decks = await readAll();
  registerDecks(decks.map(toDeck));
  setHidden(await loadHidden());
  setMaker(await makerId());
  emptyTrash();
  return decks;
}

export async function listCustomDecks(): Promise<SavedDeck[]> {
  return readAll();
}

/** Opens the photo library for one photo. Returns its uri, or null if cancelled. */
export async function pickPhoto(): Promise<string | null> {
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  return res.canceled ? null : (res.assets[0]?.uri ?? null);
}

export interface OpenPhoto {
  uri: string;
  width: number;
  height: number;
}

/** Big enough that a tight crop still looks sharp. */
const CROP_SIDE = 2048;

/** Gets a photo ready to crop: turned upright, a size the phone can handle, and measured. */
export async function openPhoto(uri: string): Promise<OpenPhoto> {
  const out = await (await fitWithin(uri, CROP_SIDE)).saveAsync({ format: SaveFormat.JPEG, compress: 0.92 });
  return { uri: out.uri, width: out.width, height: out.height };
}

export async function cropPhoto(photo: OpenPhoto, box: Box): Promise<string> {
  const img = await ImageManipulator.manipulate(photo.uri).crop(toPixels(box, photo.width, photo.height)).renderAsync();
  return (await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.92 })).uri;
}

/** The photo at its own shape, no side longer than `side`. */
async function fitWithin(uri: string, side: number) {
  const img = await ImageManipulator.manipulate(uri).renderAsync();
  if (Math.max(img.width, img.height) <= side) return img;
  return ImageManipulator.manipulate(img).resize(img.width > img.height ? { width: side } : { height: side }).renderAsync();
}

async function shrink(uri: string): Promise<string> {
  const img = await fitWithin(uri, MAX_SIDE);
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.8, base64: true });
  if (!out.base64) throw new Error('Could not read the photo.');
  return out.base64;
}

function bytes(base64: string): Uint8Array {
  const bin = atob(base64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function newId(): string {
  // Knowing the id is all it takes to see the photos, so it must not be guessable.
  const random = Array.from({ length: 14 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
  return `c-${Date.now().toString(36)}${random}`;
}

async function keepLocally(deckId: string, itemId: string, base64: string): Promise<string> {
  if (Platform.OS === 'web') return `data:image/jpeg;base64,${base64}`;
  new Directory(Paths.document, 'decks', deckId).create({ intermediates: true, idempotent: true });
  const file = new File(Paths.document, 'decks', deckId, `${itemId}.jpg`);
  file.create({ overwrite: true });
  await file.write(bytes(base64));
  return `local:${deckId}/${itemId}.jpg`;
}

async function upload(path: string, body: Uint8Array | string, contentType: string): Promise<void> {
  const { error } = await supabase().storage.from(BUCKET).upload(path, body, { contentType });
  if (error) throw new Error(error.message);
}

/** Asks for the key to a new deck. Null while offline, or before photo_decks.sql is set up. */
async function claim(id: string): Promise<string | undefined> {
  const { data } = await supabase().rpc('claim_deck', { p_id: id });
  return (data as string | null) ?? undefined;
}

// Uploaded decks waiting to be removed from the server. One that fails, such as
// with no network, stays here and is tried again the next time the app opens.
const TRASH_KEY = 'deckTrash.v1';
interface Trash {
  id: string;
  key: string;
  files: string[];
}

async function readTrash(): Promise<Trash[]> {
  return JSON.parse((await AsyncStorage.getItem(TRASH_KEY)) ?? '[]') as Trash[];
}

async function removeUploads(id: string, key: string, itemIds: string[]): Promise<void> {
  const files = [...itemIds.map((i) => `${id}/${i}.jpg`), `${id}/deck.json`];
  await AsyncStorage.setItem(TRASH_KEY, JSON.stringify([...(await readTrash()), { id, key, files }]));
  await emptyTrash();
}

async function emptyTrash(): Promise<void> {
  if (!onlineConfigured) return;
  for (const x of await readTrash()) {
    const marked = await supabase().rpc('delete_deck', { p_id: x.id, p_key: x.key });
    if (marked.error) continue;
    const gone = await supabase().storage.from(BUCKET).remove(x.files);
    if (gone.error) continue;
    await AsyncStorage.setItem(TRASH_KEY, JSON.stringify((await readTrash()).filter((y) => y.id !== x.id)));
  }
}

async function photoBase64(uri: string): Promise<string> {
  if (uri.startsWith('local:')) uri = resolve(uri);
  return shrink(uri);
}

/**
 * Saves a deck (new, or replacing `replaces`). Returns the saved deck.
 * Throws with a readable message when something is missing.
 */
export async function saveCustomDeck(name: string, photos: DraftPhoto[], asks: string[], replaces?: string): Promise<SavedDeck> {
  const clean = name.trim();
  if (!clean) throw new Error('Give your deck a name.');
  if (photos.length < MIN_PHOTOS) throw new Error(`Add at least ${MIN_PHOTOS} photos.`);
  if (photos.length > MAX_PHOTOS) throw new Error(`A deck can have up to ${MAX_PHOTOS} photos.`);
  if (photos.some((p) => !p.label.trim())) throw new Error('Give every photo a short label.');

  const id = newId();
  let shared = onlineConfigured;
  let key = shared ? await claim(id) : undefined;
  const items: SavedDeck['items'] = [];
  for (const [n, p] of photos.entries()) {
    const itemId = `p${n + 1}`;
    const base64 = await photoBase64(p.uri);
    let src = '';
    if (shared) {
      try {
        await upload(`${id}/${itemId}.jpg`, bytes(base64), 'image/jpeg');
        src = publicFileUrl(BUCKET, `${id}/${itemId}.jpg`);
      } catch {
        shared = false; // no network or bucket: fall back to this phone only
      }
    }
    if (!src) src = await keepLocally(id, itemId, base64);
    items.push({ id: itemId, label: p.label.trim().slice(0, 24), src });
  }
  // If uploads stopped partway, keep every photo on this phone instead.
  if (!shared) {
    for (const [n, it] of items.entries()) {
      if (it.src.startsWith('http')) it.src = await keepLocally(id, it.id, await photoBase64(photos[n]!.uri));
    }
    if (key) await removeUploads(id, key, items.map((i) => i.id));
    key = undefined;
  }
  const deck: SavedDeck = { id, name: clean.slice(0, 28), items, shared, key, asks: cleanAsks(asks) };
  if (shared) {
    try {
      await upload(`${id}/deck.json`, JSON.stringify({ id, name: deck.name, by: await makerId(), items: items.map(({ id: i, label, src }) => ({ id: i, label, src })) }), 'application/json');
    } catch {
      deck.shared = false;
    }
  }
  await writeAll([...(await readAll()), deck]);
  if (replaces) await deleteCustomDeck(replaces);
  registerDecks([toDeck(deck)]);
  return deck;
}

/** Deletes a deck from this phone, and its photos from the server when this phone holds its key. */
export async function deleteCustomDeck(id: string): Promise<void> {
  const all = await readAll();
  const deck = all.find((d) => d.id === id);
  await writeAll(all.filter((d) => d.id !== id));
  unregisterDeck(id);
  if (Platform.OS !== 'web') {
    try {
      const dir = new Directory(Paths.document, 'decks', id);
      if (dir.exists) dir.delete();
    } catch {
      // already gone
    }
  }
  if (deck?.key) await removeUploads(id, deck.key, deck.items.map((i) => i.id));
}

// Decks other players brought, and the ones this phone covers up.
const theirs = new Map<string, TheirDeck>();
const HIDDEN_KEY = 'hiddenDecks.v1';

export async function loadHidden(): Promise<Hidden> {
  const raw = await AsyncStorage.getItem(HIDDEN_KEY);
  return raw ? (JSON.parse(raw) as Hidden) : { decks: [], makers: [] };
}

function register(decks: Iterable<TheirDeck>): void {
  registerDecks([...decks].map((d) => (isHidden(d.id, d.by) ? coverDeck(toDeck(d)) : toDeck(d))));
}

/** Covers a deck on this phone, or everything its maker made. */
export async function hideDeck(id: string, maker?: string): Promise<void> {
  const h = await loadHidden();
  const next: Hidden = { decks: [...new Set([...h.decks, id])], makers: maker ? [...new Set([...h.makers, maker])] : h.makers };
  await AsyncStorage.setItem(HIDDEN_KEY, JSON.stringify(next));
  setHidden(next);
  register(theirs.values());
}

export async function showHidden(): Promise<void> {
  await AsyncStorage.removeItem(HIDDEN_KEY);
  setHidden({ decks: [], makers: [] });
  register(theirs.values());
}

/**
 * The deck behind a question, when another player added its photos or typed
 * the question. `typed` is true if there is text to report.
 */
export function theirDeck(questionId: string): { id: string; by?: string; typed: boolean } | undefined {
  const [head, , ask, by] = questionId.split(':');
  const id = head!.split('.')[0]!;
  const photos = theirs.get(id);
  // A pack of our pictures is never downloaded, so not having it means someone else made it.
  if (!photos && (!ask || hasDeck(id))) return undefined;
  return { id, by: by || photos?.by, typed: !!ask };
}

export type Reason = 'sexual' | 'hateful' | 'private' | 'other';

/** Sends a report about a question's photos and typed text. Returns false if it did not reach us. */
export async function reportQuestion(questionId: string, reason: Reason): Promise<boolean> {
  try {
    const { data, error } = await supabase().rpc('report_deck', { p_question_id: questionId, p_install: await installId(), p_reason: reason });
    return !error && data === true;
  } catch {
    return false;
  }
}

/**
 * Makes sure every custom deck used by these questions is loaded, fetching
 * other players' shared decks. Returns false if one could not be loaded.
 */
export async function ensureDecks(questionIds: readonly string[]): Promise<boolean> {
  const missing = [...new Set(questionIds.map((q) => q.split('.')[0] ?? ''))].filter((d) => d.startsWith('c-') && !hasDeck(d));
  if (!missing.length || !onlineConfigured) return missing.length === 0;
  let ok = true;
  setHidden(await loadHidden());
  for (const id of missing) {
    try {
      const res = await fetch(publicFileUrl(BUCKET, `${id}/deck.json`));
      if (!res.ok) throw new Error(String(res.status));
      const d = (await res.json()) as TheirDeck;
      // Only photos from this deck's own folder, whatever the file says. Those are the ones that can be reported and removed.
      const items = d.items.map((i) => ({ id: String(i.id), label: String(i.label).slice(0, 24), src: publicFileUrl(BUCKET, `${id}/${encodeURIComponent(i.id)}.jpg`) }));
      theirs.set(id, { id, name: String(d.name).slice(0, 28), by: d.by, items });
      register([theirs.get(id)!]);
    } catch {
      ok = false;
    }
  }
  return ok;
}
