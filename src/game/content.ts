// Turns the decks into game questions. A question id carries the deck, the
// prompt and the 4 options drawn for it ("dogs.adopt:golden,pug,husky,corgi"),
// so every phone and the server agree on what was shown without storing it.
// A question a player wrote rides along at the end ("m-1.q0:...:Who%20snores%3F").

import { MORE, isShared } from './moreDecks.ts';
import { DECKS, PACKS, type Deck, type Prompt } from './decks.ts';
import { getLang, t } from '../i18n/core.ts';
import { DECK_TEXT } from '../i18n/decks.ts';
import { DROPS } from '../games/onehastogo/prompts.ts';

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
export const catOf = (d: Deck, chosen?: ReadonlySet<string>): string => (d.solo && chosen?.has(d.name) ? d.name : (d.group ?? d.name));
export const isChosen = (d: Deck, chosen: ReadonlySet<string>): boolean => chosen.has(catOf(d, chosen)) || chosen.has(d.id);
/** The lobby's categories. Solo decks go last so they don't change the default picks. */
export const CATEGORIES: readonly string[] = [...new Set([...DECKS.map((d) => catOf(d)), ...DECKS.filter((d) => d.solo).map((d) => d.name)])];

/** The pack that unlocks a built-in category, or undefined when it is free. */
export function packOf(category: string): string | undefined {
  const only = new Set([category]);
  const ids = DECKS.filter((d) => catOf(d, only) === category).map((d) => d.id);
  return PACKS.find((p) => p.decks.some((id) => ids.includes(id)))?.id;
}
export const FREE_CATEGORIES: readonly string[] = CATEGORIES.filter((c) => !packOf(c));

/** The category picker's rows. */
export const MOODS: readonly { name: string; categories: readonly string[] }[] = (
  [
    ['Get to know each other', 'know', 'Date night', 'Superpower', 'Travel destination', 'Holidays', 'Sunday morning'],
    ['Food and drinks', 'food', 'Fast food orders', 'Drinks', 'Pizza toppings', 'Breakfast', 'Coffee order'],
    ['Sweets and snacks', 'sweets', 'Desserts'],
    ['Your taste', '', 'Music genre', 'Movie genre', 'Colors', 'Sports', 'Dream car'],
    ['Animals and nature', 'wild', 'Pets', 'Dogs', 'Cats', 'Flowers'],
    ['Going out', 'out'],
    ['Me time', 'chill'],
    ['Style', 'style', 'Shoes'],
    ['Home', 'home', 'Dream house style'],
  ] as const
).map(([name, row, ...first]) => ({ name, categories: [...first, ...MORE.filter((m) => m.row === row).map((m) => m.deck.name)] }));

/** The paid category everyone can play this week. It changes on Mondays, except around a holiday it fits. */
export function freeThisWeek(now = new Date()): string {
  const [month, day] = [now.getMonth() + 1, now.getDate()];
  if ((month === 12 && day >= 15) || (month === 1 && day === 1)) return 'Holidays';
  if (month === 2 && day >= 8 && day <= 14) return 'Flowers';
  const paid = CATEGORIES.filter(packOf);
  const days = Date.UTC(now.getFullYear(), month - 1, day) / 86_400_000;
  return paid[Math.floor((days + 3) / 7) % paid.length]!;
}

const deckById = new Map<string, Deck>(DECKS.map((d) => [d.id, d]));

// Custom photo decks (4cast+). Their ids start with "c-" and they are added at
// run time, from this phone's saved decks or fetched for an online game.
const custom = new Map<string, Deck>();

// Own packs: a player's mix of our own pictures (free). Their ids start with
// "m-" and their item ids are picture keys ("dogs/pug"), which every phone
// already has, so other players need nothing downloaded to see them.
export const OWN_PACK_MIN = 4;
const isMix = (id: string): boolean => id.startsWith('m-');

export function ownPackDeck(id: string, name: string, keys: readonly string[], asks?: readonly string[]): Deck {
  return { id, name, look: 'mix', items: keys.map((k) => [k, k, ''] as const), prompts: CUSTOM_PROMPTS, asks };
}

/** The picture behind a key like "dogs/pug", or undefined if we no longer have it. */
export function optionArt(key: string): OptionArt | undefined {
  const [deckId, itemId] = key.split('/');
  const deck = DECKS.find((d) => d.id === deckId);
  return deck?.items.some((i) => i[0] === itemId) ? artFor(deck, itemId!) : undefined;
}

/** The paid pack a built-in deck belongs to, or undefined when it is free. */
export function packOfDeck(deckId: string): string | undefined {
  return PACKS.find((p) => p.decks.includes(deckId))?.id;
}

// Options the player switched off in settings, as picture keys. The host's
// phone draws the questions, so the host's switches decide what comes up.
let off: ReadonlySet<string> = new Set();
export const MIN_ON = 4;

export function setOptionsOff(keys: Iterable<string>): void {
  off = new Set(keys);
}

export function getOptionsOff(): ReadonlySet<string> {
  return off;
}

/** The items of a deck that can still come up. */
function drawable(deck: Deck, without: ReadonlySet<string> = off): Deck['items'] {
  const skip = getLang() === 'en' ? [] : (US_ONLY[deck.id] ?? []);
  return deck.items.filter((i) => !skip.includes(i[0]) && !without.has(`${deck.id}/${i[0]}`));
}

/** Every question shows 4 options, so a deck must keep at least that many on. */
export function canTurnOff(key: string): boolean {
  const deck = DECKS.find((d) => d.id === key.split('/')[0]);
  return !!deck && drawable(deck, new Set([...off, key])).length >= MIN_ON;
}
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

export interface Hidden {
  decks: string[];
  makers: string[];
}

// Decks and people this player reported, and the random id that goes with the questions typed on this phone.
let hidden: Hidden = { decks: [], makers: [] };
let myMaker = '';

export function setHidden(next: Hidden): void {
  hidden = next;
  deckVersion++;
  listeners.forEach((f) => f());
}

export function isHidden(deckId: string, maker?: string): boolean {
  return hidden.decks.includes(deckId) || (!!maker && hidden.makers.includes(maker));
}

export function setMaker(id: string): void {
  myMaker = id;
}

/** A photo deck with its name, labels and photos covered. The questions stay playable. */
export function coverDeck(deck: Deck): Deck {
  return { ...deck, name: t('Hidden deck'), items: deck.items.map((i, n) => [i[0], t('Photo {n}', { n: n + 1 }), ''] as const) };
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

export const MAX_ASKS = 24;
export const MAX_ASK_LENGTH = 80;

/** Tidies the questions a player typed: no blanks, repeats, stray braces or half emoji. */
export function cleanAsks(asks: readonly string[]): string[] {
  const tidy = asks.map((a) =>
    Array.from(a.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim())
      .filter((ch) => !/^[\uD800-\uDFFF]$/.test(ch))
      .slice(0, MAX_ASK_LENGTH)
      .join('')
      .trim(),
  );
  return [...new Set(tidy.filter(Boolean))].slice(0, MAX_ASKS);
}

/**
 * How guessers see a question the player wrote for the driver. Simple English
 * ones are turned around ("What would you order?" becomes "What would {name}
 * order?"). Anything else is shown as written, after the driver's name.
 */
export function askGuess(ask: string): string {
  if (ask.match(/\b(you\w*|i|me|my|mine|we|our|us)\b/gi)?.length === 1) {
    const turned = ask
      .replace(/\b(would|could|should|can|will|did|had|if|when) you(?= )/i, '$1 {name}')
      .replace(/\bdo you(?= )/i, (m) => (m[0] === 'D' ? 'Does {name}' : 'does {name}'))
      .replace(/\bare you(?= )/i, (m) => (m[0] === 'A' ? 'Is {name}' : 'is {name}'))
      .replace(/\byour(?= )/i, "{name}'s");
    // "if you like" would need "likes", so only keep the forms that read right.
    const odd = /\b(if|when) \{name\} (?!could|would|had|were|won|got|went|lost)/i.test(turned);
    if (turned.includes('{name}') && !odd) return turned;
  }
  return t("{name}'s pick: {q}", { q: ask });
}

/** Written questions are spread over the 3 rounds in the order they were typed. */
type Written = Prompt & { ask?: string };
const askPrompt = (n: number, ask: string): Written => ({ id: `q${n}`, tier: ((n % 3) + 1) as Prompt['tier'], pick: ask, guess: askGuess(ask), ask });

/** `mixAsks` is false when the host hasn't paid for written questions in own packs. */
function promptsOf(deck: Deck, mixAsks: boolean): readonly Written[] {
  const asks = deck.look === 'mix' && !mixAsks ? [] : (deck.asks ?? []);
  return [...asks.map((a, n) => askPrompt(n, a)), ...deck.prompts];
}

function readAsk(promptId: string, text: string): Written | undefined {
  try {
    const ask = cleanAsks([decodeURIComponent(text)])[0];
    return ask ? askPrompt(Number(promptId.slice(1)) || 0, ask) : undefined;
  } catch {
    return undefined;
  }
}

function artFor(deck: Deck, itemId: string): OptionArt {
  if (deck.look === 'mix') return optionArt(itemId) ?? { kind: 'swatch', color: '#333333', label: '?' };
  const item = deck.items.find((i) => i[0] === itemId);
  if (!item) return { kind: 'swatch', color: '#333333', label: '?' };
  const label = DECK_TEXT[getLang()]?.[deck.id]?.items[item[0]] ?? item[1];
  if (deck.look === 'swatch') return { kind: 'swatch', color: item[2], label };
  if (deck.look === 'photo' && !item[2]) return { kind: 'swatch', color: '#4A5A66', label };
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
  const [head, list, ask, maker] = id.split(':');
  const [deckId, promptId] = (head ?? '').split('.');
  // Another player's own pack isn't on this phone, but its id says it all.
  const deck = deckById.get(deckId ?? '') ?? (isMix(deckId ?? '') ? ownPackDeck(deckId!, '', []) : undefined);
  const covered = !!ask && isHidden(deckId ?? '', maker);
  const drop = DROPS.find((p) => p.id === promptId);
  const prompt: Prompt | undefined = covered
    ? { id: '', tier: 1, pick: t('Hidden question'), guess: t('Hidden question') }
    : ask ? readAsk(promptId ?? '', ask) : drop ?? deck?.prompts.find((p) => p.id === promptId);
  const items = (list ?? '').split(',');
  if (!deck || !prompt || items.length !== 4) return { ...UNKNOWN, id };
  const options = items.map((i) => artFor(deck, i)) as Question['options'];
  const text = DECK_TEXT[getLang()]?.[deck.id];
  const local = text?.prompts[prompt.id];
  const custom = deck.look === 'photo' || deck.look === 'mix';
  // Questions that aren't one deck's own are translated with the screen text.
  const shared = (custom && !ask) || prompt === drop;
  return {
    id,
    category: custom ? deck.name : (text?.name ?? deck.name),
    tier: prompt.tier,
    pick: local?.[0] ?? (shared ? t(prompt.pick) : prompt.pick),
    guess: local?.[1] ?? (shared ? t(prompt.guess) : prompt.guess),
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

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

type Slot = { deck: Deck; prompt: Written };

/** Options that only make sense in the US. Hosts playing in another language never draw them. */
const US_ONLY: Record<string, readonly string[]> = { holidays: ['thanksgiving', 'july4', 'superbowl'] };

/** The ids of a deck's items that can come up together. */
export function distinctItems(deck: Deck): string[] {
  const all = shuffle([...drawable(deck)]).map((i) => i[0]);
  // An own pack can hold two pictures with one name (golf the sport, golf on Sunday). Don't show both.
  const labels = all.map((i) => artFor(deck, i).label);
  const distinct = all.filter((_, n) => labels.indexOf(labels[n]!) === n);
  return distinct.length < 4 ? all : distinct;
}

function questionId({ deck, prompt }: Slot): string {
  const items = distinctItems(deck).slice(0, 4);
  return `${deck.id}.${prompt.id}:${items.join(',')}${prompt.ask ? `:${encodeURIComponent(prompt.ask)}${myMaker && `:${myMaker}`}` : ''}`;
}

/** A question for the daily game: one prompt with 4 options that make sense in every country. */
export function questionFor(deck: Deck, promptId: string, random: () => number): string {
  const items = deck.items.map((i) => i[0]).filter((i) => !US_ONLY[deck.id]?.includes(i));
  const drawn = items.map((i) => [random(), i] as const).sort((a, b) => a[0] - b[0]).slice(0, 4);
  return `${deck.id}.${promptId}:${drawn.map(([, i]) => i).join(',')}`;
}

/** Whether this version of the app has a built-in question and all 4 of its options. */
export function hasQuestion(id: string): boolean {
  const [head, list] = id.split(':');
  const [deckId, promptId] = (head ?? '').split('.');
  const deck = DECKS.find((d) => d.id === deckId);
  const items = (list ?? '').split(',');
  return !!deck?.prompts.some((p) => p.id === promptId) && items.length === 4 && items.every((i) => deck.items.some((x) => x[0] === i));
}

/** Categories that rooms with someone under 13 don't offer. */
export const GROWN_UP: readonly string[] = ['Date night', 'First date', 'Night out', 'Cocktails', 'Wine'];

/** Alcohol, gambling and dating, as picture keys and as "deck.prompt". Players 13 and up see it, unless someone in the room is under 13. */
const GROWN_UP_ONLY = new Set([
  ...['margarita', 'beer', 'wine', 'mojito', 'pinacolada', 'espmartini', 'oldfashioned', 'maitai', 'sangria', 'spritz', 'seltzer', 'whiskey', 'champagne'].map((i) => `drinks/${i}`),
  'holidays/oktoberfest',
  'pasta/vodka',
  'weddings/vineyard',
  'getaways/winecountry',
  'partythemes/casinonight',
  'tvshows/dating',
  'guilty/stalking',
  'breakfast.hangover',
  'sunday.hungover',
]);

/** Dating, bars and wild nights: questions left out for players under 13. Checked against the English text. */
const MATURE =
  /\b(date|dates|dating|ex|exes|crush|love life|partner|romance|breakup|break up|heartbroken|dumped|get over someone|someone new|flirts|dealbreaker|morning after|get left for|leave you for|bar|barista|drinks|night out|wild saturday|bad decision|regretting|stranger|get kicked off|police|arrested|relationship|honeymoon|attractive|vegas|bet|pawn|love life|propose|for love|win someone back)\b/i;
const kidSafe = (p: Prompt) => !MATURE.test(`${p.pick} ${p.guess}`.replaceAll('running partner', ''));

/** Our decks as someone under 13 sees them. */
export const KID_DECKS: readonly Deck[] = DECKS.filter((d) => !GROWN_UP.includes(d.name)).map((d) => ({
  ...d,
  items: d.items.filter((i) => !GROWN_UP_ONLY.has(`${d.id}/${i[0]}`)),
  prompts: d.prompts.filter((p) => !GROWN_UP_ONLY.has(`${d.id}.${p.id}`) && kidSafe(p)),
}));

/**
 * 8 questions per round, round 1 easiest. Questions the player wrote come first. Then it prefers the host's decks and prompts
 * nobody has seen lately, spreads each round across as many decks as it can,
 * and tops up from other decks when the chosen ones run short, first from the same rows of the picker. A question whose id ends in 2 ("cold2") asks nearly
 * the same as the one without it ("cold"), so a game uses both only when the chosen decks have nothing else left.
 */
export function pickGameQuestions(categories: readonly string[] = CATEGORIES, recent: readonly string[] = [], perRound = 8, mixAsks = true, builtIn = false): string[] {
  const chosen = new Set(categories.length ? categories : CATEGORIES);
  const pool = builtIn ? KID_DECKS : [...DECKS, ...customDecks().filter((d) => chosen.has(d.id))];
  const seen = new Set(recent.map(promptKey));
  const topics = new Set<string>();
  const rows = MOODS.filter((m) => m.categories.some((c) => chosen.has(c)));
  const topic = (s: Slot) => isShared(s.prompt.id) ? s.prompt.id : `${s.deck.id}.${s.prompt.ask ? s.prompt.id : s.prompt.id.replace(/2$/, '')}`;
  const ids: string[] = [];
  for (const tier of [1, 2, 3] as const) {
    const all: Slot[] = pool.flatMap((deck) => promptsOf(deck, mixAsks).filter((p) => p.tier === tier).map((prompt) => ({ deck, prompt })));
    const fresh = (s: Slot) => !seen.has(`${s.deck.id}.${s.prompt.id}`);
    const mine = (s: Slot) => isChosen(s.deck, chosen);
    const cat = (s: Slot) => catOf(s.deck, chosen);
    const ranked = [
      ...shuffle(all.filter((s) => s.prompt.ask && fresh(s))),
      ...shuffle(all.filter((s) => s.prompt.ask && !fresh(s))),
      ...shuffle(all.filter((s) => mine(s) && !s.prompt.ask && fresh(s))),
      ...shuffle(all.filter((s) => mine(s) && !s.prompt.ask && !fresh(s))),
      ...shuffle(all.filter((s) => !mine(s) && fresh(s))),
      ...shuffle(all.filter((s) => !mine(s) && !fresh(s))),
    ];
    if (ranked.length < perRound) throw new Error(`Need ${perRound} tier ${tier} questions`);
    const picked: Slot[] = [];
    // Each category gets at most `cap` questions per round, so 4 picked
    // categories share a round 2-2-2-2 even when one (like Pets) has more decks.
    const take = (pool: Slot[], cap: number, repeats = false) => {
      const count = new Map<string, number>();
      for (const s of picked) count.set(cat(s), (count.get(cat(s)) ?? 0) + 1);
      for (const s of pool) {
        if (picked.length === perRound) return;
        const c = cat(s);
        if (picked.includes(s) || (count.get(c) ?? 0) >= cap || (!repeats && topics.has(topic(s)))) continue;
        picked.push(s);
        topics.add(topic(s));
        count.set(c, (count.get(c) ?? 0) + 1);
      }
    };
    const mineRanked = ranked.filter(mine);
    const near = (s: Slot) => rows.some((r) => r.categories.includes(catOf(s.deck)));
    const others = ranked.filter((s) => !mine(s));
    const otherRanked = [...others.filter(near), ...others.filter((s) => !near(s))];
    const mineCats = new Set(mineRanked.map(cat)).size || 1;
    // Use the host's categories first, spread evenly, then top up from others.
    take(mineRanked, 1);
    take(mineRanked, Math.ceil(perRound / mineCats));
    take(mineRanked, perRound);
    take(mineRanked, perRound, true);
    take(otherRanked, 1);
    take(otherRanked, perRound);
    ids.push(...shuffle(picked).map(questionId));
  }
  return ids;
}

/** How many questions per round the chosen categories can fill on their own. */
export function questionsAvailable(categories: readonly string[], mixAsks = true): number {
  const chosen = new Set(categories);
  const decks = [...DECKS, ...customDecks()].filter((d) => isChosen(d, chosen));
  return Math.min(...([1, 2, 3] as const).map((t) => decks.reduce((n, d) => n + promptsOf(d, mixAsks).filter((p) => p.tier === t).length, 0)));
}

export function guessText(q: Question, name: string): string {
  return q.guess.replace('{name}', name);
}
