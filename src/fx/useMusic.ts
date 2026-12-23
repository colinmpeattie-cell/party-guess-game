import { useEffect } from 'react';
import { useGame } from '../backend/store.ts';
import { setMusic } from './music.ts';

/** The winner's jingle plays alone, then the menu music comes back. */
const WIN_MS = 7000;

/** Follows the game: menu music outside a game and in the lobby, game music during the rounds. */
export function useMusic() {
  const { game, state } = useGame();
  const status = game && state ? state.status : 'lobby';
  // Quiet while the answer lands.
  const hush = status === 'playing' && state?.phase === 'answer';
  useEffect(() => {
    if (status === 'finished') {
      setMusic(null);
      const id = setTimeout(() => setMusic('home'), WIN_MS);
      return () => clearTimeout(id);
    }
    setMusic(status === 'lobby' ? 'home' : 'game', hush ? 0.25 : 1);
  }, [status, hush]);
}
