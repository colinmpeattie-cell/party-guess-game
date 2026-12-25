// The host's category picks, shared by the lobby and the category picker.

import { useCallback, useState, useSyncExternalStore } from 'react';
import { useFocusEffect } from 'expo-router';
import { CATEGORIES, FREE_CATEGORIES, GROWN_UP, customDecks, freeThisWeek, getDeckVersion, hasDeck, packOf, packOfDeck, subscribeDecks } from '../game/content.ts';
import { GAME_CATEGORIES } from '../game/decks.ts';
import { canMakeCustomDecks, ownsPack, useOwnership } from './purchases.ts';
import { loadCategories, saveCategories } from './store.ts';

/** `builtIn` leaves out packs and photo decks that players made. */
export function useCategories(builtIn = false) {
  // The host picks exactly GAME_CATEGORIES categories; they cover all 3 rounds.
  const [cats, setCats] = useState<string[]>(() => FREE_CATEGORIES.slice(0, GAME_CATEGORIES));
  useSyncExternalStore(subscribeDecks, getDeckVersion);
  const owned = useOwnership();
  // Packs built from our pictures are free. Photo decks need 4cast+.
  const mine = builtIn ? [] : customDecks().filter((d) => d.look === 'mix' || canMakeCustomDecks(owned));

  // Reload on focus: the picker and the lobby are separate screens.
  useFocusEffect(
    useCallback(() => {
      loadCategories().then((c) => {
        const saved = (c ?? []).filter((x) => (CATEGORIES as readonly string[]).includes(x) || hasDeck(x)).slice(-GAME_CATEGORIES);
        if (saved.length) setCats(saved);
      });
    }, []),
  );

  const lacks = (pack: string | undefined) => !!pack && !ownsPack(owned, pack);
  const weekly = freeThisWeek();
  const locked = (c: string): boolean => {
    // An own pack locks if it holds pictures from a paid pack the host no longer has.
    const own = mine.find((d) => d.id === c);
    if (own) return own.look === 'mix' && own.items.some((i) => lacks(packOfDeck(i[0].split('/')[0]!)));
    return lacks(packOf(c)) && c !== weekly;
  };
  // Only play picks that still exist and that this host can use.
  const playing = cats.filter((c) => !(builtIn && GROWN_UP.includes(c)) && ((CATEGORIES as readonly string[]).includes(c) || mine.some((d) => d.id === c)) && !locked(c));

  /** Adds or drops a pick. Returns false if it is locked. A 5th pick drops the oldest. */
  const toggle = (c: string): boolean => {
    if (locked(c)) return false;
    const next = playing.includes(c) ? playing.filter((x) => x !== c) : [...playing, c].slice(-GAME_CATEGORIES);
    setCats(next);
    saveCategories(next);
    return true;
  };

  /** This week's free category, unless the host owns it anyway. */
  const free = lacks(packOf(weekly)) ? weekly : undefined;
  return { playing, mine, locked, toggle, free };
}
