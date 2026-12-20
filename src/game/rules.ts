// Every number here comes from the design doc's Decisions table.
// supabase/schema.sql mirrors these values; change both together.

export const ROUNDS = 3;
export const QUESTIONS_PER_ROUND = 8;
export const MIN_PLAYERS = { party: 3, duos: 2 } as const;
export const MAX_PLAYERS = { party: 8, duos: 2 } as const;

/** Guess timer per round, in seconds. */
export const GUESS_SECONDS = [8, 7, 5];
/** Round multiplier. */
export const ROUND_MULTIPLIER = [1, 2, 3];

export const SELECTION_MS = 60_000;
export const REVEAL_MS = 2_000;
export const ANSWER_MS = 3_000;
export const LEADERBOARD_MS = 4_000;
export const RECAP_MS = 6_000;
/** Extra time the server allows for a guess or pick in flight when the clock runs out. */
export const GRACE_MS = 500;

export const MAX_POINTS = 1000;
export const STREAK_BONUS = 1.1;
export const STREAK_CAP = 5;

export function guessMs(round: number): number {
  return GUESS_SECONDS[round - 1] * 1000;
}

/**
 * Kahoot-style speed score: an instant answer earns the full amount and a
 * last-second one earns half, then the round multiplier and streak bonus apply.
 * `streakBefore` is the number of correct answers in a row before this one.
 */
export function pointsFor(elapsedMs: number, round: number, streakBefore: number): number {
  const ratio = Math.min(Math.max(elapsedMs, 0) / guessMs(round), 1);
  const speed = MAX_POINTS * (1 - ratio / 2);
  const streak = Math.pow(STREAK_BONUS, Math.min(streakBefore, STREAK_CAP));
  return Math.round(speed * ROUND_MULTIPLIER[round - 1] * streak);
}
