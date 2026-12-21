// Languages. Screen text is written in English and looked up in a small
// dictionary per language (ui.<lang>.ts), so English is always the fallback.
// Deck text (names, options, prompts) lives in decks.<lang>.ts keyed by ids.

import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { LANGS, getLang, subscribeLang, applyLang, type Lang } from './core.ts';

export { LANGS, getLang, t, type Lang } from './core.ts';
const KEY = 'lang.v1';

function detect(): Lang {
  try {
    const code = getLocales()[0]?.languageCode ?? 'en';
    return (LANGS.some((l) => l.id === code) ? code : 'en') as Lang;
  } catch {
    return 'en';
  }
}
applyLang(detect());

export function setLang(l: Lang): void {
  applyLang(l);
  AsyncStorage.setItem(KEY, l);
}

/** Restores a language the player picked by hand. */
export async function loadLang(): Promise<void> {
  const saved = (await AsyncStorage.getItem(KEY)) as Lang | null;
  if (saved && saved !== getLang() && LANGS.some((x) => x.id === saved)) applyLang(saved);
}

export function useLang(): Lang {
  return useSyncExternalStore(subscribeLang, getLang);
}
