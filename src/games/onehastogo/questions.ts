// Draws the questions of One Has to Go: any four pictures of one deck, and one of three ways to ask.
import type { Deck } from '../../game/decks.ts';
import { DECKS } from '../../game/decks.ts';
import { CATEGORIES, KID_DECKS, catOf, customDecks, distinctItems, isChosen, shuffle } from '../../game/content.ts';
import { QUESTIONS_PER_ROUND, ROUNDS } from '../../game/rules.ts';
import { DROPS, isDrop } from './prompts.ts';

const TOTAL = ROUNDS * QUESTIONS_PER_ROUND;

/** The pictures this phone was asked about lately, as "dogs/pug". */
const seenIn = (recent: readonly string[]): Set<string> =>
  new Set(
    recent.flatMap((id) => {
      const [head, list] = id.split(':');
      const [deck, prompt] = head!.split('.');
      return isDrop(prompt) && list ? list.split(',').map((i) => `${deck}/${i}`) : [];
    }),
  );

const fours = (items: readonly string[]): string[][] => Array.from({ length: Math.floor(items.length / 4) }, (_, i) => items.slice(i * 4, i * 4 + 4));

/** Two goes through a deck: each picture once, the ones not seen lately first, and then in new fours. */
function setsOf(deck: Deck, seen: ReadonlySet<string>): [first: string[][], again: string[][]] {
  const items = shuffle(distinctItems(deck));
  const first = fours([...items.filter((i) => !seen.has(`${deck.id}/${i}`)), ...items.filter((i) => seen.has(`${deck.id}/${i}`))]);
  const key = (four: string[]) => [...four].sort().join();
  const had = new Set(first.map(key));
  return [first, fours(shuffle(items)).filter((f) => !had.has(key(f)))];
}

/** 24 questions, spread evenly over the host's categories. Other decks fill in only when those run out. */
export function pickDrops(categories: readonly string[] = CATEGORIES, recent: readonly string[] = [], builtIn = false): string[] {
  const chosen = new Set(categories.length ? categories : CATEGORIES);
  const pool = builtIn ? KID_DECKS : [...DECKS, ...customDecks().filter((d) => chosen.has(d.id))];
  const seen = seenIn(recent);
  const decks = shuffle([...pool]).map((deck) => {
    const [first, again] = setsOf(deck, seen);
    return { deck, first, again, mine: isChosen(deck, chosen), cat: catOf(deck, chosen) };
  });
  const picked: { deck: Deck; four: string[] }[] = [];
  const perCat = new Map<string, number>();
  const perDeck = new Map<string, number>();
  const used = (d: (typeof decks)[number]) => (perCat.get(d.cat) ?? 0) * 100 + (perDeck.get(d.deck.id) ?? 0);
  // The category, and in it the deck, that came up least goes next.
  const take = (from: typeof decks, which: 'first' | 'again') => {
    while (picked.length < TOTAL) {
      const next = from.filter((d) => d[which].length).sort((a, b) => used(a) - used(b))[0];
      if (!next) return;
      picked.push({ deck: next.deck, four: next[which].shift()! });
      perCat.set(next.cat, (perCat.get(next.cat) ?? 0) + 1);
      perDeck.set(next.deck.id, (perDeck.get(next.deck.id) ?? 0) + 1);
    }
  };
  const mine = decks.filter((d) => d.mine);
  const others = decks.filter((d) => !d.mine);
  take(mine, 'first');
  take(mine, 'again');
  take(others, 'first');
  // All three ways to ask come up in every three questions, in a new order each time.
  const asks = Array.from({ length: TOTAL / DROPS.length }, () => shuffle([...DROPS])).flat();
  return picked.map(({ deck, four }, i) => `${deck.id}.${asks[i]!.id}:${four.join(',')}`);
}

/** Whether other decks have to fill in, because the chosen ones hold too few pictures. */
export function dropsRunShort(categories: readonly string[]): boolean {
  const chosen = new Set(categories);
  // A deck of four has only one question in it. Any other can be gone through twice.
  const n = [...DECKS, ...customDecks()].filter((d) => isChosen(d, chosen)).map((d) => distinctItems(d).length);
  return n.reduce((sum, items) => sum + (items === 4 ? 1 : Math.floor(items / 4) * 2), 0) < TOTAL;
}
