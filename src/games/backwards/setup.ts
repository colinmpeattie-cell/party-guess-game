import type { Setup } from '../setups.ts';
import { chooseWords, playedKey } from './words.ts';

/** Who guessed in this phone's last game, so a rematch suggests someone new. */
let last = '';
export const rememberGuesser = (id: string) => {
  last = id;
};

export const setUpBackwards: Setup = (s, recent) => {
  const words = chooseWords(Math.max(2, s.players.length - 1), recent);
  const others = s.players.filter((p) => p.id !== last);
  const guesser = others[Math.floor(Math.random() * others.length)]?.id;
  return { send: { words, guesser }, remember: words.map(playedKey) };
};
