import { GUESS_SECONDS } from '../game/rules.ts';
import type { Phase, RoomState } from '../game/types.ts';
import { asksQuestions, type RoomGameId } from './list.ts';

/** The phases with their own tune, and its length in seconds (src/fx/music.ts has 5, 7 and 8). It must match the timer. */
const TUNES: Partial<Record<RoomGameId, Partial<Record<Phase, number>>>> = {
  thisorthat: { pick: 5, guess: 8 },
};

/** The tune for what is on screen now, or 0 when the menu music plays instead. */
export function tuneOf(s: RoomState | null): number {
  if (s?.status !== 'playing' || !s.phase) return 0;
  if (asksQuestions(s.game)) return s.phase === 'guess' ? GUESS_SECONDS[s.round - 1]! : 0;
  return TUNES[s.game]?.[s.phase] ?? 0;
}
