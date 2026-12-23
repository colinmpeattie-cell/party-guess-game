// Turns the decks into game questions. A question id carries the deck, the
// prompt and the 4 options drawn for it ("dogs.adopt:golden,pug,husky,corgi"),
// so every phone and the server agree on what was shown without storing it.

import { DECKS, PACKS, type Deck, type Prompt } from './decks.ts';
import { getLang, t } from '../i18n/core.ts';
import { DECK_TEXT } from '../i18n/decks.ts';

export type OptionArt =
  | { kind: 'swatch'; color: string; label: string }
  | { kind: 'image'; key: string; label: string; uri?: string };

export interface Question {
  id: string;
  category: string;
  tier: 1 | 2 | 3;
  /** What the driver sees in the selection phase. */
  pick: string;
  /** What guessers see. `{name}` is the driver's name. */
  guess: string;
  options: [OptionArt, OptionArt, OptionArt, OptionArt];
}

/**
 * The category a deck counts toward: its group if it has one (Pets), else its
 * name. A solo deck (Dogs) counts as itself when the host chose it by name, so
 * picking both Pets and Dogs gives dog questions plus questions on other pets.
 */
const catOf = (d: Deck, chosen?: ReadonlySet<string>): string => (d.solo && chosen?.has(d.name) ? d.name : (d.group ?? d.name));
const isChosen = (d: Deck, chosen: ReadonlySet<string>): boolean => chosen.has(catOf(d, chosen)) || chosen.has(d.id);
/** The lobby's categories. Solo decks go last so they don't change the default picks. */
export const CATEGORIES: readonly string[] = [...new Set([...DECKS.map((d) => catOf(d)), ...DECKS.filter((d) => d.solo).map((d) => d.name)])];

/** The pack that unlocks a built-in category, or undefined when it is free. */
export function packOf(category: string): string | undefined {
  const only = new Set([category]);
  const ids = DECKS.filter((d) => catOf(d, only) === category).map((d) => d.id);
  return PACKS.find((p) => p.decks.some((id) => ids.includes(id)))?.id;
}
export const FREE_CATEGORIES: readonly string[] = CATEGORIES.filter((c) => !packOf(c));

const deckById = new Map<string, Deck>(DECKS.map((d) => [d.id, d]));

// Custom photo decks (4cast+). Their ids start with "c-" and they are added at
// run time, from this phone's saved decks or fetched for an online game.
const custom = new Map<string, Deck>();
const listeners = new Set<() => void>();
let deckVersion = 0;

export function registerDecks(decks: readonly Deck[]): void {
  for (const d of decks) {
    custom.set(d.id, d);
    deckById.set(d.id, d);
  }
  deckVersion++;
  listeners.forEach((f) => f());
}

export function unregisterDeck(id: string): void {
  custom.delete(id);
  deckById.delete(id);
  deckVersion++;
  listeners.forEach((f) => f());
}

export function customDecks(): Deck[] {
  return [...custom.values()];
}

export function hasDeck(id: string): boolean {
  return deckById.has(id);
}

export function subscribeDecks(f: () => void): () => void {
  listeners.add(f);
  return () => listeners.delete(f);
}

export function getDeckVersion(): number {
  return deckVersion;
}

/** Prompts every custom deck uses, two per round. */
export const CUSTOM_PROMPTS: readonly Prompt[] = [
  { id: 'a', tier: 1, pick: 'Which one would you pick?', guess: 'Which one would {name} pick?' },
  { id: 'b', tier: 1, pick: 'Which one do you like most?', guess: 'Which one does {name} like most?' },
  { id: 'c', tier: 2, pick: 'Which is your favorite?', guess: "Which is {name}'s favorite?" },
  { id: 'd', tier: 2, pick: 'Which one would you choose first?', guess: 'Which one would {name} choose first?' },
  { id: 'e', tier: 3, pick: 'If you could only keep one, which?', guess: 'If {name} could only keep one, which?' },
  { id: 'f', tier: 3, pick: 'Which one says the most about you?', guess: 'Which one says the most about {name}?' },
];

function artFor(deck: Deck, itemId: string): OptionArt {
  const item = deck.items.find((i) => i[0] === itemId);
  if (!item) return { kind: 'swatch', color: '#333333', label: '?' };
  const label = DECK_TEXT[getLang()]?.[deck.id]?.items[item[0]] ?? item[1];
  if (deck.look === 'swatch') return { kind: 'swatch', color: item[2], label };
  if (deck.look === 'photo') return { kind: 'image', key: `${deck.id}/${item[0]}`, label, uri: item[2] };
  return { kind: 'image', key: `${deck.id}/${item[0]}`, label };
}

const UNKNOWN: Question = {
  id: 'unknown',
  category: 'Colors',
  tier: 1,
  pick: 'Pick one',
  guess: 'Which did {name} pick?',
  options: [
    { kind: 'swatch', color: '#D62828', label: 'Red' },
    { kind: 'swatch', color: '#0047AB', label: 'Blue' },
    { kind: 'swatch', color: '#1B5E20', label: 'Green' },
    { kind: 'swatch', color: '#FFD60A', label: 'Yellow' },
  ],
};

export function getQuestion(id: string): Question {
  const [head, list] = id.split(':');
  const [deckId, promptId] = (head ?? '').split('.');
  const deck = deckById.get(deckId ?? '');
  const prompt = deck?.prompts.find((p) => p.id === promptId);
  const items = (list ?? '').split(',');
  if (!deck || !prompt || items.length !== 4) return { ...UNKNOWN, id };
  const options = items.map((i) => artFor(deck, i)) as Question['options'];
  const text = DECK_TEXT[getLang()]?.[deck.id];
  const local = text?.prompts[prompt.id];
  const custom = deck.look === 'photo';
  return {
    id,
    category: custom ? deck.name : (text?.name ?? deck.name),
    tier: prompt.tier,
    pick: local?.[0] ?? (custom ? t(prompt.pick) : prompt.pick),
    guess: local?.[1] ?? (custom ? t(prompt.guess) : prompt.guess),
    options,
  };
}

/** A built-in deck's name in the player's language. `name` is the English name. */
export function deckLabel(name: string): string {
  const deck = DECKS.find((d) => d.name === name);
  if (deck) return DECK_TEXT[getLang()]?.[deck.id]?.name ?? name;
  // A group's name is translated under its lowercase id (Pets -> pets).
  return DECK_TEXT[getLang()]?.[name.toLowerCase()]?.name ?? name;
}

/** The deck and prompt part of a question id, used to avoid repeats across games. */
export function promptKey(id: string): string {
  return id.split(':')[0] ?? id;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

type Slot = { deck: Deck; prompt: Prompt };

/** Options that only make sense in the US. Hosts playing in another language never draw them. */
const US_ONLY: Record<string, readonly string[]> = { holidays: ['thanksgiving', 'july4', 'superbowl'] };

function questionId({ deck, prompt }: Slot): string {
  const skip = getLang() === 'en' ? [] : (US_ONLY[deck.id] ?? []);
  const items = shuffle(deck.items.filter((i) => !skip.includes(i[0]))).slice(0, 4).map((i) => i[0]);
  return `${deck.id}.${prompt.id}:${items.join(',')}`;
}

/**
 * 8 questions per round, round 1 easiest. Prefers the host's decks and prompts
 * nobody has seen lately, spreads each round across as many decks as it can,
 * and tops up from other decks when the chosen ones run short.
 */
export function pickGameQuestions(categories: readonly string[] = CATEGORIES, recent: readonly string[] = [], perRound = 8): string[] {
  const chosen = new Set(categories.length ? categories : CATEGORIES);
  const pool = [...DECKS, ...customDecks().filter((d) => chosen.has(d.id))];
  const seen = new Set(recent.map(promptKey));
  const ids: string[] = [];
  for (const tier of [1, 2, 3] as const) {
    const all: Slot[] = pool.flatMap((deck) => deck.prompts.filter((p) => p.tier === tier).map((prompt) => ({ deck, prompt })));
    const fresh = (s: Slot) => !seen.has(`${s.deck.id}.${s.prompt.id}`);
    const mine = (s: Slot) => isChosen(s.deck, chosen);
    const cat = (s: Slot) => catOf(s.deck, chosen);
    const ranked = [
      ...shuffle(all.filter((s) => mine(s) && fresh(s))),
      ...shuffle(all.filter((s) => mine(s) && !fresh(s))),
      ...shuffle(all.filter((s) => !mine(s) && fresh(s))),
      ...shuffle(all.filter((s) => !mine(s) && !fresh(s))),
    ];
    if (ranked.length < perRound) throw new Error(`Need ${perRound} tier ${tier} questions`);
    const picked: Slot[] = [];
    // Each category gets at most `cap` questions per round, so 4 picked
    // categories share a round 2-2-2-2 even when one (like Pets) has more decks.
    const take = (pool: Slot[], cap: number) => {
      const count = new Map<string, number>();
      for (const s of picked) count.set(cat(s), (count.get(cat(s)) ?? 0) + 1);
      for (const s of pool) {
        if (picked.length === perRound) return;
        const c = cat(s);
        if (picked.includes(s) || (count.get(c) ?? 0) >= cap) continue;
        picked.push(s);
        count.set(c, (count.get(c) ?? 0) + 1);
      }
    };
    const mineRanked = ranked.filter(mine);
    const otherRanked = ranked.filter((s) => !mine(s));
    const mineCats = new Set(mineRanked.map(cat)).size || 1;
    // Use the host's categories first, spread evenly, then top up from others.
    take(mineRanked, 1);
    take(mineRanked, Math.ceil(perRound / mineCats));
    take(mineRanked, perRound);
    take(otherRanked, 1);
    take(otherRanked, perRound);
    ids.push(...shuffle(picked).map(questionId));
  }
  return ids;
}

/** How many questions per round the chosen categories can fill on their own. */
export function questionsAvailable(categories: readonly string[]): number {
  const chosen = new Set(categories);
  const decks = [...DECKS, ...customDecks()].filter((d) => isChosen(d, chosen));
  return Math.min(...([1, 2, 3] as const).map((t) => decks.reduce((n, d) => n + d.prompts.filter((p) => p.tier === t).length, 0)));
}

export function guessText(q: Question, name: string): string {
  return q.guess.replace('{name}', name);
}
