// What the host's phone sends when it starts each game that goes by steps.
import type { RoomState } from '../game/types.ts';
import type { RoomGameId } from './list.ts';
import { chooseTopics } from './blindranking/topics.ts';
import { setUpBackwards } from './backwards/setup.ts';
import { chooseLineups, nextDrafters } from './draft20/lists.ts';
import { choosePairs } from './thisorthat/pairs.ts';
import { chooseChains, played } from './wordchain/chains.ts';

/** `recent`: what this phone played lately, newest first. `send` goes to the game's `start`, and `remember` joins that list. */
export type Setup = (s: RoomState, recent: readonly string[]) => { send: unknown; remember: string[] };

export const SETUPS: Partial<Record<RoomGameId, Setup>> = {
  thisorthat: (s, recent) => {
    const pairs = choosePairs(recent, s.builtIn);
    return { send: { pairs }, remember: pairs };
  },
  // Who goes first. 840 divides evenly by any number of players, so nobody is favored.
  mynumber: () => ({ send: { spin: Math.floor(Math.random() * 840) }, remember: [] }),
  blindranking: (s, recent) => {
    const topics = chooseTopics(recent, s.builtIn);
    return { send: { topics }, remember: topics.flat() };
  },
  backwards: setUpBackwards,
  wordchain: (_s, recent) => {
    const chains = chooseChains(recent);
    return { send: { chains, first: Math.random() < 0.5 ? 0 : 1 }, remember: played(chains) };
  },
  // What was played is remembered from the results: only one of the lists comes up.
  draft20: (s, recent) => ({ send: { lineups: chooseLineups(recent, s.builtIn), drafters: nextDrafters(s) }, remember: [] }),
  // Who starts with whom.
  sameword: () => ({ send: { turn: Math.floor(Math.random() * 1000) }, remember: [] }),
};
