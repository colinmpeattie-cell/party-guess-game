import { useEffect } from 'react';
import { gameNow, useGame } from '../backend/store.ts';
import { GUESS_SECONDS } from '../game/rules.ts';
import { loadTimed, setMusic, startTimed, stopTimed } from './music.ts';

/** ending.wav plays alone, then the menu music comes back. */
const ENDING_MS = 14000;

/** Follows the game: menu music outside a game, on the leaderboard and between rounds, and a tune with every question's timer. */
export function useMusic() {
  const { game, state } = useGame();
  const status = game && state ? state.status : 'lobby';
  const board = status === 'playing' && state?.phase === 'leaderboard';
  useEffect(() => {
    if (status === 'finished') {
      setMusic(null);
      const id = setTimeout(() => setMusic('home'), ENDING_MS);
      return () => clearTimeout(id);
    }
    // Questions have their own tunes, and the quiet after them lets the answer land. The tune is back for
    // the leaderboard, and goes on from where the last one stopped.
    if (status === 'playing') setMusic(board ? 'home' : null, 0.8, true);
    else setMusic('home', status === 'lobby' ? 1 : 0.6);
  }, [status, board]);

  const inGame = !!game && status !== 'lobby';
  useEffect(() => {
    if (inGame) loadTimed();
  }, [inGame]);

  const guessing = !!game && status === 'playing' && state?.phase === 'guess';
  const seconds = GUESS_SECONDS[(state?.round ?? 1) - 1]!;
  const endsAt = state?.phaseEndsAt ?? 0;
  useEffect(() => {
    if (!guessing) return;
    startTimed(seconds, seconds - (endsAt - gameNow()) / 1000);
    return stopTimed;
  }, [guessing, seconds, endsAt]);
}
