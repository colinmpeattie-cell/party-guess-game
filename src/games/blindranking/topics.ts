// Which topics a game gets, and their five pictures. Any of our categories works.

import { DECKS, type Deck } from '../../game/decks.ts';
import { KID_DECKS, deckLabel, getOptionsOff } from '../../game/content.ts';
import { PLACES, TOPICS } from './rules.ts';

export const topicName = (id: string): string => deckLabel(DECKS.find((d) => d.id === id)?.name ?? id);

function shuffle<T>(all: readonly T[]): T[] {
  const a = [...all];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** One game's topics, each five picture keys: what this phone hasn't seen lately first, and at most one kind of pet. */
export function chooseTopics(recent: readonly string[] = [], builtIn = false): string[][] {
  const off = getOptionsOff();
  // The other games remember their own things in the same list. Ours are plain picture keys.
  const ours = recent.filter((k) => /^[a-z0-9]+\/[a-zA-Z0-9]+$/.test(k));
  const seen = new Set(ours);
  const lastPlayed = new Map<string, number>();
  ours.forEach((k, i) => {
    const deck = k.split('/')[0]!;
    if (!lastPlayed.has(deck)) lastPlayed.set(deck, i);
  });
  const age = (d: Deck) => lastPlayed.get(d.id) ?? Infinity;
  const keysOf = (d: Deck) => d.items.map((i) => `${d.id}/${i[0]}`).filter((k) => !off.has(k));
  const decks = shuffle(builtIn ? KID_DECKS : DECKS).filter((d) => keysOf(d).length >= PLACES);
  // Never played comes first, then the longest ago.
  decks.sort((a, b) => (age(a) === age(b) ? 0 : age(b) - age(a)));
  const chosen: Deck[] = [];
  for (const d of decks) if (chosen.length < TOPICS && !(d.group && chosen.some((c) => c.group === d.group))) chosen.push(d);
  return shuffle(chosen).map((d) => {
    const fresh = shuffle(keysOf(d)).sort((a, b) => Number(seen.has(a)) - Number(seen.has(b)));
    return shuffle(fresh.slice(0, PLACES));
  });
}
