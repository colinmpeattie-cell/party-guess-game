// The daily game on this phone: today's questions from the server (supabase/daily.sql), and what this player has
// done with them so far. The guesses, the score and the streak stay on the phone; only the 10 picks are sent.

import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DAILY, NO_STREAK, canPlay, easternDay, makeSets, marks, played, type DailyGame, type Streak } from '../game/daily.ts';
import { dailyId } from './ids.ts';
import { rpc } from './online.ts';

/**
 * A build made with EXPO_PUBLIC_TEST_DAILY=1 plays the daily game without a server. Yesterday's crowd is made up,
 * and the screen says so. Real players never see made-up answers.
 */
export const PRACTICE = process.env.EXPO_PUBLIC_TEST_DAILY === '1';

export interface Progress {
  day: string;
  /** What they think most people picked yesterday. */
  guesses: number[];
  /** Whether each guess was right. */
  marks: boolean[];
  /** Their own answers for today. */
  picks: number[];
  /** The picks have reached the server, so today is finished. */
  sent: boolean;
  streak: Streak;
  /** Their answers on the last day they finished, to show beside what most people picked. */
  mine?: { day: string; picks: number[] };
}

const KEY = 'daily.v1';
let progress: Progress = { day: '', guesses: [], marks: [], picks: [], sent: false, streak: NO_STREAK };
const listeners = new Set<() => void>();

function save(next: Progress): Promise<void> {
  progress = next;
  listeners.forEach((f) => f());
  return AsyncStorage.setItem(KEY, JSON.stringify(next));
}

export async function loadDaily(): Promise<void> {
  const raw = await AsyncStorage.getItem(KEY);
  if (raw) progress = JSON.parse(raw) as Progress;
  listeners.forEach((f) => f());
}

export function useDaily(): Progress {
  return useSyncExternalStore(
    (f) => {
      listeners.add(f);
      return () => listeners.delete(f);
    },
    () => progress,
  );
}

/** Today's game. A new day starts the progress over. Throws a readable message when it can't be played. */
export async function openDaily(): Promise<DailyGame> {
  const game = PRACTICE ? practiceGame() : await rpc<DailyGame | null>('daily_game', {}).catch((e: Error & { refused?: boolean }) => {
    throw e.refused ? new Error('The daily game isn’t ready yet. Try again later.') : e;
  });
  if (!game) throw new Error('The daily game isn’t ready yet. Try again later.');
  if (!canPlay(game)) throw new Error('Update 4cast to play today’s questions.');
  if (progress.day !== game.day) await startDay(game.day);
  return game;
}

const startDay = (day: string) =>
  save({ ...progress, day, guesses: [], marks: [], picks: [], sent: false, mine: progress.sent ? { day: progress.day, picks: progress.picks } : progress.mine });

export function guess(game: DailyGame, choice: number): void {
  if (!game.last || progress.guesses.length >= DAILY) return;
  const guesses = [...progress.guesses, choice];
  save({ ...progress, guesses, marks: marks(game.last, guesses) });
}

export function pick(choice: number): void {
  if (progress.picks.length < DAILY) save({ ...progress, picks: [...progress.picks, choice] });
}

/** Sends the finished picks. False when that day ended before they were in. */
export async function finishDay(): Promise<boolean> {
  const { day, picks } = progress;
  const counted = PRACTICE || (await rpc<boolean>('daily_answer', { p_player: await dailyId(), p_day: day, p_picks: picks }));
  // Sent twice, such as after a lost connection: the streak only counts a day once.
  if (counted) await save({ ...progress, sent: true, streak: played(progress.streak, day) });
  return counted;
}

/** Practice only: today again, from the start. */
export const practiceAgain = () => save({ ...progress, guesses: [], marks: [], picks: [], sent: false });

/** The same game all day long, so leaving and coming back works like the real one. */
function practiceGame(): DailyGame {
  const day = easternDay();
  const n = Date.parse(`${day}T00:00:00Z`) / 86_400_000;
  const random = seeded(7);
  const sets = makeSets(new Set(), random);
  const counts = sets[(n - 1) % sets.length]!.map(() => [0, 1, 2, 3].map(() => 10 + Math.floor(random() * 90)));
  return {
    day,
    questions: sets[n % sets.length]!,
    left: 6 * 3600,
    last: {
      day: '',
      questions: sets[(n - 1) % sets.length]!,
      people: 212,
      top: counts.map((c) => c.flatMap((x, i) => (x === Math.max(...c) ? [i] : []))),
      counts,
    },
  };
}

/** Numbers from 0 to 1 that come out the same every time (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
