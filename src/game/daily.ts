// The daily game's rules: guess what most people picked yesterday, then answer today's 10. The day, the questions
// and the totals come from supabase/daily.sql.

import { DECKS, type Deck } from './decks.ts';
import { hasQuestion, questionFor } from './content.ts';

export const DAILY = 10;

/** Yesterday, as everyone answered it. */
export interface LastDay {
  day: string;
  questions: string[];
  people: number;
  /** For each question, the option picked most, or several when they tied. */
  top: number[][];
  /** For each question, how many people picked each option. Only once 50 people have answered. */
  counts: number[][] | null;
}

export interface DailyGame {
  /** Such as "2026-12-25", on the US East Coast. */
  day: string;
  questions: string[];
  /** Null when too few people played yesterday. */
  last: LastDay | null;
  /** Seconds until the next day. */
  left: number;
}

export interface Streak {
  /** Days in a row. */
  count: number;
  /** The last day played, or '' before the first. */
  last: string;
  /** Missed days this streak can still survive. */
  saves: number;
}
export const NO_STREAK: Streak = { count: 0, last: '', saves: 0 };
/** Every 7 days in a row earn a saved day, and you can hold 2. */
export const SAVE_EVERY = 7;
export const MAX_SAVES = 2;

const dayNumber = (day: string) => Date.parse(`${day}T00:00:00Z`) / 86_400_000;
/** How many days were missed between the last one played and `day`. */
export const missedBefore = (s: Streak, day: string) => (s.last ? Math.max(0, dayNumber(day) - dayNumber(s.last) - 1) : 0);

/** The streak as it stands on `day`: 0 days once more were missed than were saved. */
export const streakOn = (s: Streak, day: string): Streak => (s.count && missedBefore(s, day) > s.saves ? NO_STREAK : s);

/** The streak after finishing `day`. */
export function played(s: Streak, day: string): Streak {
  if (s.last && s.last >= day) return s;
  const now = streakOn(s, day);
  const count = now.count + 1;
  const saves = now.saves - missedBefore(now, day) + (count % SAVE_EVERY === 0 ? 1 : 0);
  return { count, last: day, saves: Math.min(MAX_SAVES, saves) };
}

/** Which days of the current 7 to fill in, out of 7. A day that isn't played yet doesn't count. */
export const weekFilled = (count: number) => (count === 0 ? 0 : ((count - 1) % SAVE_EVERY) + 1);

/** For each guess, whether it was one of the most picked. */
export const marks = (last: LastDay, guesses: readonly number[]): boolean[] => guesses.map((g, i) => last.top[i]!.includes(g));

/** Whole percentages of one question's picks. */
export function percents(counts: readonly number[]): number[] {
  const sum = counts.reduce((a, b) => a + b, 0);
  return counts.map((n) => (sum ? Math.round((n / sum) * 100) : 0));
}

/** Today on the US East Coast, by this phone's clock. The server has the last word. */
export function easternDay(now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/** Whether this version of the app has every one of these questions and pictures. */
export const canPlay = (g: DailyGame): boolean => [...g.questions, ...(g.last?.questions ?? [])].every(hasQuestion);

/**
 * Sets of 10 questions, each from 10 different decks, that use every question at most once. `used` holds the
 * questions already in older sets, as "dogs.adopt". A few are left over when they no longer fill a set.
 */
export function makeSets(used: ReadonlySet<string>, random: () => number = Math.random): string[][] {
  const mix = <T>(list: readonly T[]) => list.map((x) => [random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  const left = new Map<Deck, string[]>(DECKS.map((d) => [d, mix(d.prompts.map((p) => p.id).filter((id) => !used.has(`${d.id}.${id}`)))]));
  const sets: string[][] = [];
  for (;;) {
    // The decks with the most questions left go first, so they all run out together.
    const decks = mix([...left.keys()]).filter((d) => left.get(d)!.length).sort((a, b) => left.get(b)!.length - left.get(a)!.length).slice(0, DAILY);
    if (decks.length < DAILY) return sets;
    sets.push(mix(decks).map((d) => questionFor(d, left.get(d)!.pop()!, random)));
  }
}
