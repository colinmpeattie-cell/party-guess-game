import { useEffect } from 'react';
import { gameNow, useGame } from '../backend/store.ts';
import { calmMusic, quietAnswer, tuneOf } from '../games/music.ts';
import { loadTimed, setMusic, startTimed, stopTimed } from './music.ts';

/** ending.wav plays alone, then the menu music comes back. */
const ENDING_MS = 14000;

/** When the result has been heard, and the music may come back under what is left of the answer. */
const RESULT_MS = 2100;
/** The menu music leaves this long before the timer starts, so the question's tune takes over without a gap. */
const HANDOVER_MS = 300;

/** Follows the game: menu music everywhere, except while a question's own tune plays and in the quiet around its answer. */
export function useMusic() {
  const { game, state } = useGame();
  const status = game && state ? state.status : 'lobby';
  const phase = status === 'playing' ? (state?.phase ?? null) : null;
  const endsAt = state?.phaseEndsAt ?? 0;
  const seconds = tuneOf(state);
  const quiet = quietAnswer(state);
  const calm = calmMusic(state);
  useEffect(() => {
    const later = (ms: number, f: () => void) => {
      const id = setTimeout(f, ms);
      return () => clearTimeout(id);
    };
    if (status === 'finished') {
      setMusic(null);
      return later(ENDING_MS, () => setMusic('home'));
    }
    if (status !== 'playing') return setMusic('home', status === 'lobby' ? 1 : 0.8);
    // It goes on from where it stopped each time, like one long song.
    if (phase === 'leaderboard') return setMusic('home', 1, true);
    if (phase === 'reveal') {
      setMusic('home', 0.6, true);
      return later(endsAt - gameNow() - HANDOVER_MS, () => setMusic(null, 1, true));
    }
    if (calm) return setMusic('think');
    // Phases of the newer games without a tune of their own.
    if (!seconds && phase !== 'answer' && !quiet) return setMusic('home', 0.6, true);
    setMusic(null, 1, true);
    if (phase === 'answer' && !quiet) return later(RESULT_MS, () => setMusic('home', 0.4, true));
  }, [status, phase, endsAt, seconds, quiet, calm]);

  const inGame = !!game && status !== 'lobby';
  useEffect(() => {
    if (inGame) loadTimed();
  }, [inGame]);

  useEffect(() => {
    if (!game || !seconds) return;
    startTimed(seconds, seconds - (endsAt - gameNow()) / 1000);
    return stopTimed;
  }, [game, seconds, endsAt]);
}
