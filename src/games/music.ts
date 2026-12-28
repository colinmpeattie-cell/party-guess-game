import { GUESS_SECONDS } from '../game/rules.ts';
import type { Phase, RoomState } from '../game/types.ts';
import { asksQuestions, type RoomGameId } from './list.ts';

/** The phases with their own tune, and its length in seconds (src/fx/music.ts has 5, 7, 8, 10 and 15). It must match the timer. */
const TUNES: Partial<Record<RoomGameId, Partial<Record<Phase, number>>>> = {
  thisorthat: { pick: 5, guess: 8 },
  mynumber: { guess: 15 },
  blindranking: { place: 10 },
  wordchain: { turn: 15 },
  draft20: { bid: 10, offer: 10, vote: 15 },
};

/** The tune for what is on screen now, or 0 when the menu music plays instead. */
export function tuneOf(s: RoomState | null): number {
  if (s?.status !== 'playing' || !s.phase) return 0;
  if (asksQuestions(s.game)) return s.phase === 'guess' ? GUESS_SECONDS[s.round - 1]! : 0;
  return TUNES[s.game]?.[s.phase] ?? 0;
}

/** Games that stay quiet for the whole answer, because news lands until just before the next timer, or in every step without a tune, to listen and record. */
const QUIET_ANSWERS: readonly RoomGameId[] = ['thisorthat', 'mynumber', 'blindranking', 'wordchain', 'draft20', 'backwards'];

export const quietAnswer = (s: RoomState | null) => !!s && QUIET_ANSWERS.includes(s.game);

/** Longer timers, which have the calm loop instead of a tune. */
const CALM: Partial<Record<RoomGameId, readonly Phase[]>> = {
  mynumber: ['ask'],
  blindranking: ['vote'],
  sameword: ['type', 'show'],
};

export const calmMusic = (s: RoomState | null) => s?.status === 'playing' && !!s.phase && !!CALM[s.game]?.includes(s.phase);
