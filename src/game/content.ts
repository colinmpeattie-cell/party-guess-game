// Turns the decks into game questions. A question id carries the deck, the
// prompt and the 4 options drawn for it ("pets.adopt:golden,pug,tabby,bunny"),
// so every phone and the server agree on what was shown without storing it.

import { DECKS, type Deck, type Prompt } from './decks.ts';

export type OptionArt =
  | { kind: 'swatch'; color: string; label: string }
  | { kind: 'image'; key: string; label: string };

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

export const CATEGORIES: readonly string[] = DECKS.map((d) => d.name);

const deckById = new Map(DECKS.map((d) => [d.id, d]));

function artFor(deck: Deck, itemId: string): OptionArt {
  const item = deck.items.find((i) => i[0] === itemId);
  if (!item) return { kind: 'swatch', color: '#333333', label: '?' };
  if (deck.look === 'swatch') return { kind: 'swatch', color: item[2], label: item[1] };
  return { kind: 'image', key: `${deck.id}/${item[0]}`, label: item[1] };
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
  return { id, category: deck.name, tier: prompt.tier, pick: prompt.pick, guess: prompt.guess, options };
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

function questionId({ deck, prompt }: Slot): string {
  const items = shuffle([...deck.items]).slice(0, 4).map((i) => i[0]);
  return `${deck.id}.${prompt.id}:${items.join(',')}`;
}

/**
 * 8 questions per round, round 1 easiest. Prefers the host's decks and prompts
 * nobody has seen lately, spreads each round across as many decks as it can,
 * and tops up from other decks when the chosen ones run short.
 */
export function pickGameQuestions(categories: readonly string[] = CATEGORIES, recent: readonly string[] = [], perRound = 8): string[] {
  const chosen = new Set(categories.length ? categories : CATEGORIES);
  const seen = new Set(recent.map(promptKey));
  const ids: string[] = [];
  for (const tier of [1, 2, 3] as const) {
    const all: Slot[] = DECKS.flatMap((deck) => deck.prompts.filter((p) => p.tier === tier).map((prompt) => ({ deck, prompt })));
    const fresh = (s: Slot) => !seen.has(`${s.deck.id}.${s.prompt.id}`);
    const mine = (s: Slot) => chosen.has(s.deck.name);
    const ranked = [
      ...shuffle(all.filter((s) => mine(s) && fresh(s))),
      ...shuffle(all.filter((s) => mine(s) && !fresh(s))),
      ...shuffle(all.filter((s) => !mine(s) && fresh(s))),
      ...shuffle(all.filter((s) => !mine(s) && !fresh(s))),
    ];
    if (ranked.length < perRound) throw new Error(`Need ${perRound} tier ${tier} questions`);
    // Use the host's chosen decks first, spread one per deck, then fill from
    // other decks (again one per deck where possible).
    const picked: Slot[] = [];
    const take = (pool: Slot[], spread: boolean) => {
      const used = new Set(picked.map((s) => s.deck.id));
      for (const s of pool) {
        if (picked.length === perRound) return;
        if (picked.includes(s) || (spread && used.has(s.deck.id))) continue;
        picked.push(s);
        used.add(s.deck.id);
      }
    };
    const mineRanked = ranked.filter(mine);
    const otherRanked = ranked.filter((s) => !mine(s));
    take(mineRanked, true);
    take(mineRanked, false);
    take(otherRanked, true);
    take(otherRanked, false);
    ids.push(...shuffle(picked).map(questionId));
  }
  return ids;
}

/** How many questions per round the chosen categories can fill on their own. */
export function questionsAvailable(categories: readonly string[]): number {
  const chosen = new Set(categories);
  const decks = DECKS.filter((d) => chosen.has(d.name));
  return Math.min(...([1, 2, 3] as const).map((t) => decks.reduce((n, d) => n + d.prompts.filter((p) => p.tier === t).length, 0)));
}

export function guessText(q: Question, name: string): string {
  return q.guess.replace('{name}', name);
}
