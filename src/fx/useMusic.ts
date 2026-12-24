import { useEffect } from 'react';
import { gameNow, useGame } from '../backend/store.ts';
import { GUESS_SECONDS } from '../game/rules.ts';
import { setMusic, startTimed, stopTimed } from './music.ts';

/** ending.wav plays alone, then the menu music comes back. */
const ENDING_MS = 14000;

/** Follows the game: menu music outside a game and between rounds, and a tune with every question's timer. */
export function useMusic() {
  const { game, state } = useGame();
  const status = game && state ? state.status : 'lobby';
  useEffect(() => {
    if (status === 'finished') {
      setMusic(null);
      const id = setTimeout(() => setMusic('home'), ENDING_MS);
      return () => clearTimeout(id);
    }
    // Questions have their own tunes, and the quiet between them lets the answer land.
    setMusic(status === 'playing' ? null : 'home', status === 'lobby' ? 1 : 0.6);
  }, [status]);

  const guessing = !!game && status === 'playing' && state?.phase === 'guess';
  const seconds = GUESS_SECONDS[(state?.round ?? 1) - 1]!;
  const endsAt = state?.phaseEndsAt ?? 0;
  useEffect(() => {
    if (!guessing) return;
    startTimed(seconds, seconds - (endsAt - gameNow()) / 1000);
    return stopTimed;
  }, [guessing, seconds, endsAt]);
}
